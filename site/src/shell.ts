import {$, $$, html, reduced, fine, clamp, lerp, pointer, lenis, scrollToTarget, toast} from './core';
import {createMenu} from './menu';
import {initCountdowns} from './countdown';
import {SECRETS} from './facts';
import {arrive, initTransitions, navigate} from './transition';

/* ================================================================== */
/* One rAF loop for the whole site; pages plug in with onFrame()        */
/* ================================================================== */
export type Frame = (t: number, y: number, vel: number, vh: number) => void;
const frames: Frame[] = [];
export const onFrame = (f: Frame) => void frames.push(f);
export const ui = {menuOpen: false, ready: false};
const readyFns: (() => void)[] = [];
/** run once the page is visible (after the intro or the arrival transition) */
export const onReady = (f: () => void) => (ui.ready ? f() : void readyFns.push(f));

/* ================================================================== */
/* Text splitting                                                      */
/* ================================================================== */
export function splitWords(el: HTMLElement) {
  let i = 0;
  const out = document.createDocumentFragment();
  el.childNodes.forEach((node) => {
    const isEm = node.nodeName === 'EM';
    (node.textContent ?? '').split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return void out.appendChild(document.createTextNode(' '));
      const w = document.createElement('span');
      w.className = 'w';
      const inner = document.createElement(isEm ? 'em' : 'span');
      inner.className = 'w__i';
      inner.textContent = part;
      inner.style.setProperty('--i', String(i++));
      w.appendChild(inner);
      out.appendChild(w);
    });
  });
  el.textContent = '';
  el.appendChild(out);
}
export function splitInto(el: HTMLElement, cls: string, twin = false) {
  const text = el.textContent ?? '';
  el.textContent = '';
  el.setAttribute('aria-label', text);
  return Array.from(text).map((ch, i) => {
    const s = document.createElement('span');
    s.className = cls;
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--i', String(i));
    const c = ch === ' ' ? '\u00a0' : ch;
    s.innerHTML = twin ? `<span>${c}</span><span>${c}</span>` : `<span>${c}</span>`;
    el.appendChild(s);
    return s;
  });
}

/* ================================================================== */
/* Videos that play only while you can see them                         */
/* ================================================================== */
export const playWhenVisible = (v: HTMLVideoElement, threshold: number) =>
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && ui.ready && !ui.menuOpen) {
        if (v.preload === 'none') v.preload = 'auto';
        void v.play().catch(() => undefined);
      } else v.pause();
    },
    {threshold},
  ).observe(v);

export function initShell() {
  $$('[data-split]').forEach(splitWords);
  $$('[data-roll]').forEach((e) => splitInto(e, 'rc', true));
  $$('.menu__txt[data-letters]').forEach((e) => splitInto(e, 'ml'));
  const markLetters = $$('[data-mark]').flatMap((e) => splitInto(e, 'l'));
  $$('.year').forEach((e) => (e.textContent = String(new Date().getFullYear())));

  initTransitions();
  const menu = createMenu(navigate);

  /* in-page anchors (#top, #lab-hum …) glide instead of jumping */
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href')!;
      if (href.length < 2 || !document.querySelector(href)) return;
      e.preventDefault();
      scrollToTarget(href);
    }),
  );
  if (location.hash && document.querySelector(location.hash)) window.setTimeout(() => scrollToTarget(location.hash, true), 60);

  /* share buttons: native share sheet, or copy the link */
  $$<HTMLButtonElement>('[data-share]').forEach((b) =>
    b.addEventListener('click', async () => {
      const data = {title: b.dataset.share, text: `${b.dataset.share} · Pip Explains`, url: location.href};
      try {
        if (navigator.share) return void (await navigator.share(data));
        await navigator.clipboard.writeText(location.href);
        b.firstChild!.textContent = 'Link copied ';
      } catch {
        /* cancelled */
      }
    }),
  );

  /* type "why" anywhere: Pip shares a secret */
  let buf = '';
  let n = Math.floor(Math.random() * SECRETS.length);
  window.addEventListener('keydown', (e) => {
    const tg = e.target as HTMLElement;
    if (tg.closest('input, textarea, select') || e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-3);
    if (buf !== 'why') return;
    buf = '';
    n = (n + 1) % SECRETS.length;
    toast(SECRETS[n]);
    window.dispatchEvent(new Event('pip:why'));
  });

  /* ---------------- reveals ---------------- */
  const revealIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        revealIO.unobserve(e.target);
      }),
    {threshold: 0.12, rootMargin: '0px 0px -6% 0px'},
  );
  onReady(() => $$('[data-reveal], [data-split], [data-mark], [data-lamp], [data-flicker], .pillar, .film, .host__media, .step, .door, .stat').forEach((el) => revealIO.observe(el)));
  $$<HTMLVideoElement>('video[data-inview]').forEach((v) => playWhenVisible(v, 0.3));

  /* ---------------- chapter marker ---------------- */
  const chapter = $('.chapter');
  const chapterNo = $('.chapter__no');
  const chapterName = $('.chapter__name');
  let currentChapter = '';
  const setChapter = (val: string) => {
    if (val === currentChapter) return;
    currentChapter = val;
    chapter.classList.toggle('is-on', !!val);
    if (!val) return;
    const [no, name] = val.split('|');
    chapterNo.textContent = no;
    const old = chapterName.firstElementChild as HTMLElement | null;
    const next = document.createElement('span');
    next.textContent = name;
    next.className = 'is-enter';
    chapterName.appendChild(next);
    requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove('is-enter')));
    if (old) {
      old.classList.add('is-leave');
      window.setTimeout(() => old.remove(), 700);
    }
  };
  const top = $('#top');
  $$<HTMLElement>('[data-chapter]').forEach((s) =>
    new IntersectionObserver(([e]) => e.isIntersecting && setChapter(s === top ? '' : (s.dataset.chapter ?? '')), {rootMargin: '-48% 0px -48% 0px'}).observe(s),
  );
  if (top && !top.dataset.chapter) new IntersectionObserver(([e]) => e.isIntersecting && setChapter(''), {rootMargin: '-48% 0px -48% 0px'}).observe(top);

  /* ---------------- follow rows: light fills in from where you enter ---------------- */
  $$<HTMLElement>('.platform').forEach((p) => {
    const at = (e: PointerEvent) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--fx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      p.style.setProperty('--fy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };
    p.addEventListener('pointerenter', (e) => (at(e), p.classList.add('is-lit')));
    p.addEventListener('pointerleave', (e) => (at(e), p.classList.remove('is-lit')));
  });

  /* ---------------- film cards: preview on hover / when centred ---------------- */
  const previewIO = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting && ui.ready) {
          v.preload = 'auto';
          void v.play().catch(() => undefined);
        } else v.pause();
      }),
    {threshold: 0.75},
  );
  $$<HTMLElement>('.film[data-film], .featured').forEach((card) => {
    const v = card.querySelector('video');
    if (!v || v.hasAttribute('data-inview')) return;
    if (fine) {
      card.addEventListener('pointerenter', () => {
        v.preload = 'auto';
        void v.play().catch(() => undefined);
      });
      card.addEventListener('pointerleave', () => v.pause());
    } else previewIO.observe(v);
  });

  /* ---------------- cursor, spotlight, magnetic buttons ---------------- */
  const cursor = $('.cursor');
  const cursorLabel = $('.cursor__label');
  const spot = $('.spot');
  if (fine && !reduced) {
    html.classList.add('has-cursor');
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
    window.addEventListener('pointermove', () => cursor.classList.add('is-visible'), {passive: true});
    document.addEventListener('pointerover', (e) => {
      const tg = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor], a, button');
      const label = tg?.dataset.cursor ?? '';
      cursor.classList.toggle('is-hover', !!tg && !label);
      cursor.classList.toggle('is-label', !!label);
      if (label) cursorLabel.textContent = label;
    });
    $$<HTMLElement>('.pill, .menu-btn, .platform__arrow, .player__big').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - (r.left + r.width / 2)) * 0.2).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * 0.3).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* ---------------- the loop ---------------- */
  const header = $('.header');
  const antenna = $('.antenna');
  const parallax = $$<HTMLElement>('[data-parallax]');
  const footer = $('.footer');
  let footerVisible = false;
  new IntersectionObserver(([e]) => (footerVisible = e.isIntersecting)).observe(footer);
  let docH = document.documentElement.scrollHeight;
  new ResizeObserver(() => (docH = document.documentElement.scrollHeight)).observe(document.body);
  let lastY = window.scrollY;
  let vel = 0;
  let cx = pointer.x;
  let cy = pointer.y;
  let antP = -1;
  const t0 = performance.now();

  function frame(time: number) {
    lenis?.raf(time);
    const t = (time - t0) / 1000;
    const y = lenis ? lenis.scroll : window.scrollY;
    const vh = window.innerHeight;
    const dy = y - lastY;
    vel = lerp(vel, dy, 0.2);
    lastY = y;
    const parRects = reduced ? [] : parallax.map((el) => (el.parentElement as HTMLElement).getBoundingClientRect());
    const letterRects = !reduced && footerVisible && fine ? markLetters.map((l) => l.getBoundingClientRect()) : null;

    menu.frame();
    ui.menuOpen = menu.isRunning() && html.classList.contains('menu-open') && !html.classList.contains('menu-closing');
    if (!menu.isRunning()) {
      if (y > 160 && dy > 2) header.classList.add('is-hidden');
      else if (dy < -2 || y < 160) header.classList.remove('is-hidden');
      header.classList.toggle('is-solid', y > 40);
    }

    // the antenna: a thin line down the right edge, Pip's bulb marks how far you've read
    const p = clamp(y / Math.max(1, docH - vh));
    if (Math.abs(p - antP) > 0.0005) {
      antP = p;
      antenna.style.setProperty('--p', p.toFixed(4));
      antenna.classList.toggle('is-on', y > vh * 0.4);
    }

    if (!reduced) {
      parallax.forEach((el, i) => {
        const r = parRects[i];
        if (r.bottom < -100 || r.top > vh + 100) return;
        el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax!)).toFixed(1)}px, 0) scale(1.12)`;
      });
      if (letterRects) {
        letterRects.forEach((r, i) => {
          const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
          const k = clamp(1 - d / 360).toFixed(2);
          if (markLetters[i].dataset.k !== k) {
            markLetters[i].dataset.k = k;
            markLetters[i].style.setProperty('--k', k);
          }
        });
      }
    }
    for (const f of frames) f(t, y, vel, vh);
    if (fine && !reduced) {
      cx = lerp(cx, pointer.x, 0.22);
      cy = lerp(cy, pointer.y, 0.22);
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      spot.style.transform = `translate3d(${(cx - 450).toFixed(1)}px, ${(cy - 450).toFixed(1)}px, 0)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  initCountdowns();

  /* ---------------- first paint: intro, arrival or quick start ---------------- */
  const ready = () => {
    if (ui.ready) return;
    ui.ready = true;
    html.classList.add('is-ready');
    html.classList.remove('is-loading');
    lenis?.start();
    window.setTimeout(() => html.classList.add('is-answered'), reduced ? 0 : 1250);
    window.setTimeout(() => $('.loader')?.remove(), 1600);
    readyFns.splice(0).forEach((f) => f());
  };
  const fonts = (document as Document & {fonts?: FontFaceSet}).fonts;
  if (html.classList.contains('is-loading')) {
    // first visit: the bulb flickers on, the spotlight opens, the stage appears
    const start = performance.now();
    const minDur = reduced ? 150 : 2100;
    let ok = false;
    const poster = new Image();
    poster.src = '/media/hero.jpg';
    Promise.all([fonts?.ready ?? Promise.resolve(), poster.decode().catch(() => undefined)]).then(() => (ok = true));
    window.setTimeout(() => (ok = true), 4000);
    const wait = () => {
      if (ok && performance.now() - start >= minDur) {
        try {
          sessionStorage.setItem('pip:seen', '1');
        } catch {
          /* ignore */
        }
        return ready();
      }
      requestAnimationFrame(wait);
    };
    requestAnimationFrame(wait);
  } else {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      arrive(ready);
    };
    (fonts?.ready ?? Promise.resolve()).then(go);
    window.setTimeout(go, 700);
  }
}
