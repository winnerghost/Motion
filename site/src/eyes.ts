import {$, $$, activity, clamp, fine, lerp, pointer, reduced} from './core';

/* ================================================================== */
/* Pip's eyes: live pupils and lids over the video                      */
/* He follows you, blinks, squints when you get close, gets sleepy late */
/* at night, dozes off when you go quiet and gets dizzy if you fling    */
/* the page.                                                            */
/* ================================================================== */
type Eyes = {svg: SVGSVGElement; pupils: SVGGElement[]; centers: [number, number][]; vbW: number; vbH: number; rx: number; ry: number; x: number; y: number; visible: boolean};
type Mood = 'watch' | 'squint' | 'sleepy' | 'doze' | 'dizzy' | 'curious';
const SVGNS = 'http://www.w3.org/2000/svg';
const MOODS: Record<Mood, {lid: number; text: string}> = {
  watch: {lid: 0, text: 'He’s watching'},
  squint: {lid: 0.36, text: 'Squinting at you'},
  sleepy: {lid: 0.5, text: 'Sleepy, it’s late'},
  doze: {lid: 0.68, text: 'Dozing off…'},
  dizzy: {lid: 0.08, text: 'Whoa. Dizzy.'},
  curious: {lid: 0, text: 'Curious, isn’t he?'},
};

export function blinkEyes(svg: SVGSVGElement) {
  svg.classList.remove('is-blink');
  void svg.getBoundingClientRect();
  svg.classList.add('is-blink');
  window.setTimeout(() => svg.classList.remove('is-blink'), 200);
}

/* replace the flat blink rects with real lids: a curved edge and a lash line that slide down */
function buildLids(svg: SVGSVGElement) {
  $$<SVGRectElement>('rect.lid', svg).forEach((rect) => {
    const ell = svg.querySelector<SVGEllipseElement>(`${rect.parentElement!.getAttribute('clip-path')!.slice(4, -1)} ellipse`);
    if (!ell) return;
    const cx = ell.cx.baseVal.value;
    const cy = ell.cy.baseVal.value;
    const rx = ell.rx.baseVal.value;
    const ry = ell.ry.baseVal.value;
    const bulge = ry * 0.3;
    const yb = cy - ry - bulge;
    const x0 = cx - rx - 12;
    const x1 = cx + rx + 12;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'lid');
    const body = document.createElementNS(SVGNS, 'path');
    body.setAttribute('d', `M ${x0} ${yb - ry * 2.4} L ${x1} ${yb - ry * 2.4} L ${x1} ${yb} Q ${cx} ${yb + bulge * 2} ${x0} ${yb} Z`);
    body.setAttribute('fill', rect.getAttribute('fill') ?? '#ffa244');
    const lash = document.createElementNS(SVGNS, 'path');
    lash.setAttribute('d', `M ${x0} ${yb} Q ${cx} ${yb + bulge * 2} ${x1} ${yb}`);
    lash.setAttribute('fill', 'none');
    lash.setAttribute('stroke', '#7a3510');
    lash.setAttribute('stroke-opacity', '0.55');
    lash.setAttribute('stroke-width', String(Math.round(ry * 0.07)));
    lash.setAttribute('stroke-linecap', 'round');
    g.append(body, lash);
    rect.replaceWith(g);
    svg.style.setProperty('--travel', `${(ry * 2 + bulge + 2).toFixed(1)}px`);
  });
}

export function createEyes() {
  const eyes: Eyes[] = $$<SVGSVGElement>('svg[data-eyes]').map((svg) => {
    buildLids(svg);
    const [rx, ry] = (svg.dataset.range ?? '20 24').split(' ').map(Number);
    const vb = svg.viewBox.baseVal;
    const centers = $$<SVGEllipseElement>('clipPath ellipse', svg).map((e) => [e.cx.baseVal.value, e.cy.baseVal.value] as [number, number]);
    const st: Eyes = {svg, pupils: $$<SVGGElement>('.pupil', svg), centers, vbW: vb.width, vbH: vb.height, rx, ry, x: 0, y: 0, visible: false};
    new IntersectionObserver(([e]) => (st.visible = e.isIntersecting)).observe(svg);
    const blink = () => {
      if (st.visible && !reduced) {
        blinkEyes(svg);
        if (Math.random() < 0.18) window.setTimeout(() => blinkEyes(svg), 330);
      }
      window.setTimeout(blink, 2400 + Math.random() * 3800);
    };
    window.setTimeout(blink, 1800 + Math.random() * 2000);
    return st;
  });
  if (!eyes.length) return null;

  const moodEl = $('.mood');
  let mood: Mood = 'watch';
  let dizzyUntil = 0;
  let curiousUntil = 0;
  let night = false;
  const checkNight = () => {
    const h = new Date().getHours();
    night = h >= 23 || h < 6;
  };
  checkNight();
  window.setInterval(checkNight, 60000);

  function setMood(m: Mood) {
    if (m === mood) return;
    const wasAsleep = mood === 'doze' || mood === 'sleepy';
    mood = m;
    eyes.forEach((e) => {
      e.svg.style.setProperty('--lid', String(MOODS[m].lid));
      if (m === 'watch' && wasAsleep) blinkEyes(e.svg);
    });
    if (moodEl) {
      moodEl.classList.add('is-swap');
      window.setTimeout(() => {
        moodEl.textContent = MOODS[m].text;
        moodEl.classList.remove('is-swap');
      }, 220);
    }
  }

  window.addEventListener('pip:why', () => {
    curiousUntil = performance.now() + 3500;
    eyes.forEach((e) => blinkEyes(e.svg));
  });

  return function update(t: number, vy: number) {
    const rects = eyes.map((e) => (e.visible ? e.svg.getBoundingClientRect() : null));
    const now = performance.now();
    if (Math.abs(vy) > 70 && !reduced) dizzyUntil = now + 1500;
    let near = false;
    const idle = !pointer.active || (pointer.touch && now - pointer.last > 2500);
    eyes.forEach((e, n) => {
      const r = rects[n];
      if (!r) return;
      const s = Math.max(r.width / e.vbW, r.height / e.vbH); // preserveAspectRatio slice
      const ox = r.left + (r.width - e.vbW * s) / 2;
      const oy = r.top + (r.height - e.vbH * s) / 2;
      const ex = ox + ((e.centers[0][0] + e.centers[1][0]) / 2) * s;
      const ey = oy + ((e.centers[0][1] + e.centers[1][1]) / 2) * s;
      const span = Math.abs(e.centers[1][0] - e.centers[0][0]) * s;
      let tx: number;
      let ty: number;
      if (now < dizzyUntil) {
        tx = Math.cos(t * 11) * 0.95;
        ty = Math.sin(t * 11) * 0.95;
      } else if (now < curiousUntil) {
        tx = Math.sin(t * 2.2) * 0.12;
        ty = -0.15;
      } else if (mood === 'doze') {
        tx = Math.sin(t * 0.3) * 0.15;
        ty = 0.55;
      } else if (idle) {
        tx = Math.sin(t * 0.45) * 0.55 + Math.sin(t * 1.3) * 0.12;
        ty = Math.sin(t * 0.31) * 0.3 + clamp(vy * 0.04, -0.6, 0.6);
      } else {
        const dx = pointer.x - ex;
        const dy = pointer.y - ey;
        const d = Math.hypot(dx, dy);
        const k = Math.min(1, d / 320) / (d || 1);
        tx = dx * k;
        ty = dy * k;
        if (fine && d < span * 0.95) near = true;
      }
      const k = now < dizzyUntil ? 0.3 : 0.14;
      e.x = lerp(e.x, tx, k);
      e.y = lerp(e.y, ty, k);
      const tf = `translate(${(e.x * e.rx).toFixed(2)}px, ${(e.y * e.ry).toFixed(2)}px)`;
      for (const pu of e.pupils) pu.style.transform = tf;
    });
    if (reduced) return;
    const quiet = now - activity.last > 25000;
    const next: Mood = now < dizzyUntil ? 'dizzy' : now < curiousUntil ? 'curious' : near ? 'squint' : quiet ? 'doze' : night ? 'sleepy' : 'watch';
    if (next !== mood && eyes.some((e) => e.visible)) setMood(next);
  };
}
