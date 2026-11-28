import {$, $$, clamp, fine, html, lerp, pointer, reduced} from './core';
import {createEyes} from './eyes';
import {answerCard, shareFile, toFile} from './share';
import {onFrame, onReady, ui} from './shell';

/* ================================================================== */
/* Films archive: fanned posters, filter chips, tilting cards           */
/* ================================================================== */
export function initFilms() {
  const fan = $('.fan');
  if (fan) {
    let fx = 0;
    let fy = 0;
    onFrame(() => {
      if (reduced) return;
      const tx = fine && pointer.active ? pointer.x / window.innerWidth - 0.5 : 0;
      const ty = fine && pointer.active ? pointer.y / window.innerHeight - 0.5 : 0;
      fx = lerp(fx, tx, 0.06);
      fy = lerp(fy, ty, 0.06);
      fan.style.setProperty('--fx', fx.toFixed(3));
      fan.style.setProperty('--fy', fy.toFixed(3));
    });
  }

  const chips = $$<HTMLButtonElement>('.chip');
  const cards = $$<HTMLElement>('.fgrid .film');
  chips.forEach((c) =>
    c.addEventListener('click', () => {
      chips.forEach((x) => {
        x.classList.toggle('is-active', x === c);
        x.setAttribute('aria-selected', String(x === c));
      });
      const f = c.dataset.chip;
      let n = 0;
      cards.forEach((card) => {
        const show = f === 'All' || card.dataset.field === f;
        if (show) {
          card.hidden = false;
          const delay = n++ * 60;
          requestAnimationFrame(() => {
            card.style.transitionDelay = `${delay}ms`;
            card.classList.remove('is-out');
          });
        } else {
          card.style.transitionDelay = '0ms';
          card.classList.add('is-out');
          window.setTimeout(() => card.classList.contains('is-out') && (card.hidden = true), 380);
        }
      });
    }),
  );

  if (fine && !reduced)
    $$<HTMLElement>('[data-tilt] .film__card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateZ(10px)`;
        card.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => (card.style.transform = ''));
    });
}

/* ================================================================== */
/* Film page: the player, the premiere countdown, the reading rail      */
/* ================================================================== */
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function initFilm() {
  const player = $('[data-player]');
  if (player) {
    const v = $<HTMLVideoElement>('video', player);
    const big = $('.player__big', player);
    const toggle = $('.player__toggle', player);
    const mute = $('.player__mute', player);
    const trackEl = $('.player__track', player);
    const fill = $('.player__fill', player);
    const head = $('.player__head', player);
    const time = $('.player__time', player);
    const long = v.loop;
    const play = () => void v.play().catch(() => undefined);
    const sync = () => player.classList.toggle('is-playing', !v.paused);
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    v.addEventListener('ended', () => player.classList.add('is-ended'));
    big.addEventListener('click', () => {
      player.classList.remove('is-ended');
      if (long) v.muted = false;
      v.currentTime = v.ended ? 0 : v.currentTime;
      play();
    });
    toggle.addEventListener('click', () => (v.paused ? play() : v.pause()));
    v.addEventListener('click', () => (v.paused ? play() : v.pause()));
    mute.addEventListener('click', () => {
      v.muted = !v.muted;
      player.classList.toggle('is-muted', v.muted);
    });
    player.classList.toggle('is-muted', v.muted);
    const seek = (e: PointerEvent) => {
      const r = trackEl.getBoundingClientRect();
      if (v.duration) v.currentTime = clamp((e.clientX - r.left) / r.width) * v.duration;
    };
    trackEl.addEventListener('pointerdown', (e) => {
      trackEl.setPointerCapture(e.pointerId);
      seek(e);
      const mv = (ev: PointerEvent) => seek(ev);
      trackEl.addEventListener('pointermove', mv);
      trackEl.addEventListener('pointerup', () => trackEl.removeEventListener('pointermove', mv), {once: true});
    });
    trackEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') v.currentTime = Math.min(v.duration || 0, v.currentTime + 3);
      if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 3);
    });
    v.addEventListener('timeupdate', () => {
      const p = v.duration ? v.currentTime / v.duration : 0;
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      head.style.left = `${(p * 100).toFixed(2)}%`;
      time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration || 0)}`;
    });
    // the long-form preview loops silently, like a trailer
    if (long) onReady(() => (v.preload = 'auto', play()));
    if (html.classList.contains('is-premiere')) v.removeAttribute('src');

    // premiere countdown
    const cd = $('.countdown-to', player);
    const to = Date.parse(cd?.dataset.to ?? '');
    if (cd && to) {
      const tick = () => {
        const s = Math.max(0, Math.floor((to - Date.now()) / 1000));
        cd.textContent = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
        if (s === 0 && html.classList.contains('is-premiere')) location.reload();
      };
      tick();
      window.setInterval(tick, 1000);
    }
  }

  // reading rail: the section you're in lights up
  const toc = $$<HTMLElement>('[data-toc]');
  const secs = $$<HTMLElement>('[data-sec]');
  if (toc.length) {
    const mark = (k: string) => toc.forEach((li) => li.classList.toggle('is-on', li.dataset.toc === k));
    secs.forEach((s) => new IntersectionObserver(([e]) => e.isIntersecting && mark(s.dataset.sec!), {rootMargin: '-40% 0px -55% 0px'}).observe(s));
    toc.forEach((li) => li.addEventListener('click', () => document.querySelector(`[data-sec="${li.dataset.toc}"]`)?.scrollIntoView({behavior: 'smooth', block: 'start'})));
  }

  // next film: the poster follows the cursor across the big title
  const next = $('.nextfilm__link');
  const poster = $('.nextfilm__poster');
  if (next && poster && fine && !reduced) {
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    next.addEventListener('pointermove', (e) => {
      const r = next.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
    });
    onFrame(() => {
      px = lerp(px, tx, 0.12);
      py = lerp(py, ty, 0.12);
      poster.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${((tx - px) * 0.04).toFixed(2)}deg)`;
    });
  }
}

/* ================================================================== */
/* Questions: filters, accordion, row spotlight, share as a story card  */
/* ================================================================== */
export function initQuestions() {
  const filters = $$<HTMLButtonElement>('.filter');
  const ind = $('.filters__ind');
  if (!filters.length) return;
  const moveInd = (b: HTMLElement) => {
    ind.style.width = `${b.offsetWidth}px`;
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  filters.forEach((b) =>
    b.addEventListener('click', () => {
      filters.forEach((x) => {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-selected', String(x === b));
      });
      moveInd(b);
      const f = b.dataset.filter;
      let n = 0;
      $$<HTMLLIElement>('.q').forEach((q) => {
        const show = f === 'all' || q.dataset.status === f;
        if (show) {
          q.hidden = false;
          q.classList.add('is-in');
          const delay = n++ * 45;
          requestAnimationFrame(() => {
            q.style.transitionDelay = `${delay}ms`;
            q.classList.remove('is-out');
          });
        } else {
          q.style.transitionDelay = '0ms';
          q.classList.add('is-out');
          window.setTimeout(() => q.classList.contains('is-out') && (q.hidden = true), 280);
        }
      });
    }),
  );
  requestAnimationFrame(() => moveInd(filters[0]));
  window.addEventListener('resize', () => moveInd(filters.find((f) => f.classList.contains('is-active'))!));
  $$<HTMLLIElement>('.q').forEach((q) => {
    const btn = $<HTMLButtonElement>('.q__row', q);
    btn.addEventListener('click', () => {
      const open = !q.classList.contains('is-open');
      $$<HTMLLIElement>('.q.is-open').forEach((o) => {
        o.classList.remove('is-open');
        $('.q__row', o).setAttribute('aria-expanded', 'false');
      });
      q.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    if (fine) btn.addEventListener('pointermove', (e) => btn.style.setProperty('--x', `${e.clientX - btn.getBoundingClientRect().left}px`));
    const body = $('.q__body > div', q);
    const share = document.createElement('button');
    share.className = 'q__share link link--line';
    share.innerHTML = 'Share this answer <span class="arrow">&nearr;</span>';
    body.appendChild(share);
    let ready: Promise<File | null> | null = null;
    const prep = () =>
      (ready ??= answerCard({
        no: $('.q__no', q).textContent ?? '',
        field: $('.q__field', q).textContent ?? '',
        question: $('.q__title', q).textContent ?? '',
        answer: $('p', body).textContent ?? '',
      }).then((c) => toFile(c, `pip-explains-${$('.q__no', q).textContent}.png`)));
    btn.addEventListener('click', () => void prep());
    share.addEventListener('click', async () => {
      const f = await prep();
      if (!f) return;
      const r = await shareFile(f, `${$('.q__title', q).textContent} ${location.origin}/questions`);
      if (r === 'downloaded') share.firstChild!.textContent = 'Saved to your device ';
    });
  });
}

/* ================================================================== */
/* About: Pip's eyes, the process line, counting stats                  */
/* ================================================================== */
export function initAbout() {
  const updateEyes = createEyes();
  if (updateEyes) onFrame((t, _y, vel) => !ui.menuOpen && updateEyes(t, vel));
  const hostVideo = $<HTMLVideoElement>('.host video');
  if (hostVideo) onReady(() => void hostVideo.play().catch(() => undefined));

  const list = $('.process__list');
  const line = $('.process__line > i');
  const steps = $$<HTMLElement>('.step');
  if (list && line) {
    onFrame((_t, _y, _v, vh) => {
      const r = list.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp((vh * 0.62 - r.top) / r.height);
      line.style.transform = `scaleY(${p.toFixed(4)})`;
      steps.forEach((s) => {
        const sr = s.getBoundingClientRect();
        s.classList.toggle('is-lit', sr.top + 30 < vh * 0.62);
      });
    });
  }
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const p = clamp((now - t0) / 1400);
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }).observe(el);
  });
}
