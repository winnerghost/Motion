import {$, $$, clamp, desktop, fine, lerp, pointer, reduced} from './core';
import {createEyes} from './eyes';
import {onFrame, onReady, playWhenVisible, ui} from './shell';

/* ================================================================== */
/* Home: hero spotlight, manifesto read-along, ticker, projector reel,  */
/* the explore doors                                                    */
/* ================================================================== */
export function initHome() {
  const hero = $('.hero');
  const heroVideo = $<HTMLVideoElement>('.hero video');
  const doodles = $('.doodles');
  const manifesto = $('[data-words]');
  const ticker = $('.ticker__track');
  const updateEyes = createEyes();

  onReady(() => void heroVideo.play().catch(() => undefined));
  playWhenVisible(heroVideo, 0.05);
  let heroVisible = true;
  new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);

  // manifesto: split into words that light up as they are "read"
  const words = (manifesto.textContent ?? '').trim().split(/\s+/);
  manifesto.textContent = '';
  const manifestoWords = words.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'mw';
    s.textContent = w;
    manifesto.appendChild(s);
    if (i < words.length - 1) manifesto.appendChild(document.createTextNode(' '));
    return s;
  });

  /* ---------- projector reel ---------- */
  const films = $('.films');
  const track = $('.films__track');
  const stage = $('.films__stage');
  const filmEls = $$<HTMLElement>('.films__track .film');
  const filmCards = filmEls.map((f) => $<HTMLElement>('.film__card', f));
  const filmShades = filmEls.map((f) => $<HTMLElement>('.film__shade', f));
  const filmCount = $('.films__count b');
  const progressBar = $('.films__progress i');
  let filmsDistance = 0;
  let trackX = 0;
  let centerIdx = -1;
  let filmCenters: number[] = [];
  let stageLeft = 0;
  function layoutFilms() {
    track.style.transform = '';
    trackX = 0;
    if (desktop() && !reduced) {
      filmsDistance = Math.max(0, track.scrollWidth - track.clientWidth);
      films.style.height = `${window.innerHeight + filmsDistance * 1.25}px`;
      films.classList.add('is-pinned');
    } else {
      filmsDistance = 0;
      films.style.height = '';
      films.classList.remove('is-pinned');
    }
    filmCenters = filmEls.map((f) => f.offsetLeft + f.offsetWidth / 2);
    stageLeft = stage.getBoundingClientRect().left;
  }
  layoutFilms();
  window.addEventListener('resize', layoutFilms);
  window.addEventListener('load', layoutFilms);

  function updateFilms(vh: number) {
    const fr = films.getBoundingClientRect();
    if (fr.bottom < -50 || fr.top > vh + 50) return;
    let shift: number;
    if (filmsDistance > 0) {
      const p = clamp(-fr.top / (fr.height - vh));
      trackX = lerp(trackX, -p * filmsDistance, 0.12);
      track.style.transform = `translate3d(${trackX.toFixed(2)}px, 0, 0)`;
      progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      shift = trackX;
    } else {
      const max = track.scrollWidth - track.clientWidth;
      progressBar.style.transform = `scaleX(${max > 0 ? (track.scrollLeft / max).toFixed(4) : 0})`;
      shift = -track.scrollLeft;
    }
    // cards swing toward the light at the centre of the stage
    const mid = window.innerWidth / 2;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < filmEls.length; i++) {
      const d = (stageLeft + filmCenters[i] + shift - mid) / (window.innerWidth * 0.55);
      const a = Math.min(1.2, Math.abs(d));
      if (Math.abs(d) < bestD) {
        bestD = Math.abs(d);
        best = i;
      }
      if (reduced) continue;
      filmCards[i].style.transform = `rotateY(${(-d * 16).toFixed(2)}deg) translateZ(${(-a * 90).toFixed(1)}px) scale(${(1 - a * 0.05).toFixed(3)})`;
      filmShades[i].style.opacity = (a * 0.62).toFixed(3);
    }
    if (best !== centerIdx) {
      centerIdx = best;
      filmCount.textContent = String(best + 1).padStart(2, '0');
    }
  }

  /* ---------- explore doors: a torch follows the cursor inside each door ---------- */
  $$<HTMLElement>('.door').forEach((d) => {
    d.addEventListener('pointermove', (e) => {
      const r = d.getBoundingClientRect();
      d.style.setProperty('--lx', `${e.clientX - r.left}px`);
      d.style.setProperty('--ly', `${e.clientY - r.top}px`);
      if (!fine || reduced) return;
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
      d.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
    });
    d.addEventListener('pointerleave', () => (d.style.transform = ''));
  });

  let sx = pointer.x;
  let sy = pointer.y;
  let tickerX = 0;
  let activeWord = -2;
  let paused = false;
  onFrame((t, _y, vel, vh) => {
    if (ui.menuOpen !== paused) {
      paused = ui.menuOpen;
      if (paused) heroVideo.pause();
      else if (heroVisible) void heroVideo.play().catch(() => undefined);
    }
    if (!paused && updateEyes) updateEyes(t, vel);
    if (reduced) return;
    const heroRect = heroVisible ? hero.getBoundingClientRect() : null;
    const manRect = manifesto.getBoundingClientRect();
    if (heroRect) {
      // hero: the spotlight reveals hidden science sketches
      const auto = !fine || !pointer.active || performance.now() - pointer.last > 4000;
      const tx = auto ? heroRect.width * (0.5 + Math.sin(t * 0.33) * 0.38) : pointer.x - heroRect.left;
      const ty = auto ? heroRect.height * (0.45 + Math.sin(t * 0.47) * 0.3) : pointer.y - heroRect.top;
      const nx = lerp(sx, tx, 0.08);
      const ny = lerp(sy, ty, 0.08);
      if (Math.abs(nx - sx) > 0.3 || Math.abs(ny - sy) > 0.3) {
        doodles.style.setProperty('--mx', `${nx.toFixed(1)}px`);
        doodles.style.setProperty('--my', `${ny.toFixed(1)}px`);
      }
      sx = nx;
      sy = ny;
    }
    if (manRect.bottom > 0 && manRect.top < vh) {
      const p = clamp((vh * 0.78 - manRect.top) / (manRect.height + vh * 0.18));
      const idx = Math.floor(p * (manifestoWords.length + 1)) - 1;
      if (idx !== activeWord) {
        activeWord = idx;
        manifestoWords.forEach((w, i) => {
          w.classList.toggle('is-read', i < idx);
          w.classList.toggle('is-now', i === idx);
        });
      }
    }
    updateFilms(vh);
    const half = ticker.scrollWidth / 3;
    tickerX -= 0.45 + Math.min(18, Math.abs(vel) * 0.6);
    if (tickerX <= -half) tickerX += half;
    ticker.style.transform = `translate3d(${tickerX.toFixed(1)}px, 0, 0) skewX(${clamp(-vel * 0.25, -8, 8).toFixed(2)}deg)`;
  });
}
