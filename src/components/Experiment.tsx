import React from 'react';
import {clamp, mix} from '../lib/anim';
import {C, FONT_DISPLAY, FONT_HEAD} from '../lib/theme';

/* Props for the "You Are the Experiment" series. Screen coordinates unless noted. */
const INK = '#120C33';

/** Headphones to pass as Pip's `holding` (drawn in Pip's body coordinates). on 0..1 drops them onto his head. */
export const Headphones: React.FC<{
  on: number;
  glow?: number;
  /** glow per cup [screen-left, screen-right]; overrides glow */
  cupGlow?: [number, number];
  /** 0..1 lifts the headset, turns it round and puts it back (the cups change sides) */
  swap?: number;
  /** colour the two cups differently (cyan / pink) so a swap is visible */
  sides?: boolean;
}> = ({on, glow = 0, cupGlow, swap = 0, sides = false}) => {
  if (on <= 0.001) return null;
  const dy = (1 - on) * -260 - Math.sin(Math.PI * clamp(swap)) * 170;
  const sx = Math.cos(Math.PI * clamp(swap));
  return (
    <g transform={`translate(0 ${dy}) scale(${sx} 1)`} opacity={clamp(on * 2)}>
      <path d="M -186 -40 C -200 -300 200 -300 186 -40" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M -186 -40 C -200 -300 200 -300 186 -40" stroke="#3E3A8F" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[-1, 1].map((s, i) => {
        const g = cupGlow ? cupGlow[sx >= 0 ? i : 1 - i] : glow;
        const pad = sides ? (s < 0 ? C.cyan : C.pink) : C.pink;
        return (
          <g key={s} transform={`translate(${s * 190} -20)`}>
            {g > 0.01 && <ellipse rx={70 + g * 16} ry={96 + g * 16} fill={sides ? pad : C.cyan} opacity={0.3 * g} />}
            <rect x={-40} y={-68} width={80} height={136} rx={36} fill={sides ? pad : '#2B2560'} stroke={INK} strokeWidth={8} />
            <rect x={s > 0 ? -40 : 10} y={-52} width={30} height={104} rx={14} fill={sides ? '#2B2560' : pad} />
          </g>
        );
      })}
    </g>
  );
};

/** The phrase's waveform drawn as bars, with a playhead. p 0..1 = playback position (<0 hides the head). */
export const WaveCard: React.FC<{x: number; y: number; w?: number; h?: number; s: number; wave: number[]; p: number; label: string; staff?: number}> = ({x, y, w = 860, h = 170, s, wave, p, label, staff = 0}) => {
  const max = Math.max(...wave, 1e-6);
  const bw = w / wave.length;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w + 56, transform: `translate(-50%, -50%) scale(${s})`, opacity: clamp(s * 2), padding: '20px 28px 22px', borderRadius: 30, background: 'rgba(12,8,40,0.78)', border: '3px solid rgba(255,255,255,0.16)', boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, letterSpacing: 4}}>
        <span style={{color: C.cyan}}>{label}</span>
        <span style={{color: 'rgba(255,255,255,0.55)'}}>IDENTICAL CLIP</span>
      </div>
      <svg width={w} height={h} style={{display: 'block', overflow: 'visible'}}>
        {/* faint musical staff: it creeps in as the repetitions pile up */}
        {staff > 0.01 && [0.18, 0.34, 0.5, 0.66, 0.82].map((g) => <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke="#fff" strokeOpacity={0.16 * staff} strokeWidth={2} />)}
        {wave.map((a, i) => {
          const bh = Math.max(4, (a / max) * h * 0.9);
          const played = p >= 0 && i / wave.length <= p;
          return <rect key={i} x={i * bw + 1.5} y={(h - bh) / 2} width={bw - 3} height={bh} rx={(bw - 3) / 2} fill={played ? C.yellow : 'rgba(255,255,255,0.35)'} />;
        })}
        {p >= 0 && p <= 1 && <rect x={p * w - 2} y={-8} width={4} height={h + 16} rx={2} fill="#fff" />}
      </svg>
    </div>
  );
};

/** Big repetition counter. */
export const Counter: React.FC<{x: number; y: number; n: number; of: number; pop: number; s: number}> = ({x, y, n, of, pop, s}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * (1 + pop * 0.18)})`, opacity: clamp(s * 2), display: 'flex', alignItems: 'baseline', gap: 10}}>
    <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 170, lineHeight: 1, color: '#fff', WebkitTextStroke: '20px #120C33', paintOrder: 'stroke fill'}}>{n}</span>
    <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: 'rgba(255,255,255,0.6)', WebkitTextStroke: '9px #120C33', paintOrder: 'stroke fill'}}>/{of}</span>
  </div>
);

/** A bass-clef staff with the notes hiding in the phrase. lit = index of the note being "sung" (-1 none). */
export const NoteStaff: React.FC<{x: number; y: number; s: number; notes: {midi: number; syl: string}[]; shown: number; lit: number; t: number}> = ({x, y, s, notes, shown, lit, t}) => {
  const W = 860;
  const LINE = 30; // gap between staff lines
  const top = 60;
  // bass clef: bottom line G2 (midi 43) ... top line A3 (57). Each diatonic step = LINE/2.
  const STEP: Record<number, number> = {0: 0, 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5, 11: 6};
  const posOf = (m: number) => {
    const r = Math.round(m);
    const diat = Math.floor(r / 12) * 7 + STEP[((r % 12) + 12) % 12];
    const g2 = Math.floor(43 / 12) * 7 + STEP[43 % 12];
    return {y: top + 4 * LINE - (diat - g2) * (LINE / 2), sharp: [1, 3, 6, 8, 10].includes(((r % 12) + 12) % 12)};
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W + 56, transform: `translate(-50%, -50%) scale(${s})`, opacity: clamp(s * 2), padding: '18px 28px 26px', borderRadius: 30, background: 'rgba(255,248,232,0.97)', boxShadow: '0 30px 90px rgba(255,190,90,0.35)'}}>
      <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: '#B25A10', marginBottom: 4}}>THE NOTES HIDING IN MY VOICE</div>
      <svg width={W} height={top + 4 * LINE + 90} style={{display: 'block', overflow: 'visible'}}>
        {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={0} x2={W} y1={top + k * LINE} y2={top + k * LINE} stroke={INK} strokeWidth={3} />)}
        {/* simple bass clef */}
        <path d={`M 22 ${top + LINE * 1.2} C 22 ${top - 6} 92 ${top - 4} 86 ${top + LINE * 1.4} C 80 ${top + LINE * 3} 46 ${top + LINE * 3.9} 18 ${top + LINE * 4.2}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        <circle cx={28} cy={top + LINE * 1.05} r={10} fill={INK} />
        <circle cx={104} cy={top + LINE * 0.55} r={5} fill={INK} />
        <circle cx={104} cy={top + LINE * 1.45} r={5} fill={INK} />
        {notes.map((n, i) => {
          if (i >= shown) return null;
          const {y: ny, sharp} = posOf(n.midi);
          const cx = 210 + i * ((W - 260) / Math.max(1, notes.length - 1));
          const on = i === lit;
          const bob = on ? Math.sin(t * 12) * 3 : 0;
          return (
            <g key={i} transform={`translate(${cx} ${ny + bob})`}>
              {on && <circle r={44} fill={C.yellow} opacity={0.55} />}
              {sharp && (
                <g transform="translate(-46 0)" stroke={INK} strokeWidth={4}>
                  <line x1={-6} y1={-20} x2={-6} y2={20} />
                  <line x1={6} y1={-24} x2={6} y2={16} />
                  <line x1={-13} y1={-4} x2={13} y2={-10} strokeWidth={6} />
                  <line x1={-13} y1={10} x2={13} y2={4} strokeWidth={6} />
                </g>
              )}
              <ellipse rx={19} ry={14} transform="rotate(-20)" fill={on ? C.orange : INK} />
              <line x1={17} y1={-4} x2={17} y2={-88} stroke={on ? C.orange : INK} strokeWidth={5} />
              <text y={top + 4 * LINE - ny + 70} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={28} fill={on ? '#B25A10' : '#5A4A7A'}>
                {n.syl.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** The 12 pitch classes on a circle; a and b light up. Two arcs show the two equally short ways round. */
export const PitchCircle: React.FC<{x: number; y: number; r?: number; s: number; a: number; b: number; arcs: number; t: number}> = ({x, y, r = 250, s, a, b, arcs, t}) => {
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const ang = (pc: number) => ((pc - 2) / 12) * Math.PI * 2 - Math.PI / 2; // D at the top
  const pt = (pc: number, rr = r) => [Math.cos(ang(pc)) * rr, Math.sin(ang(pc)) * rr] as const;
  const arc = (dir: 1 | -1) => {
    const steps = 6;
    let d = '';
    for (let k = 0; k <= 24; k++) {
      const pc = a + (dir * steps * k) / 24;
      const [px, py] = pt(pc, r - 70);
      d += `${k ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    return d;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(s * 3)}>
      <circle r={r + 40} fill="rgba(12,8,40,0.7)" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
      {[1, -1].map((dir) => (
        <path key={dir} d={arc(dir as 1 | -1)} stroke={dir > 0 ? C.lime : C.pink} strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(arcs)} opacity={0.9} />
      ))}
      {NAMES.map((n, pc) => {
        const [px, py] = pt(pc);
        const on = pc === a || pc === b;
        return (
          <g key={n} transform={`translate(${px} ${py})`}>
            <circle r={on ? 46 + Math.sin(t * 6) * 3 : 32} fill={on ? (pc === a ? C.yellow : C.cyan) : 'rgba(255,255,255,0.12)'} stroke={on ? INK : 'none'} strokeWidth={6} />
            <text y={on ? 12 : 10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={on ? 36 : 26} fill={on ? INK : 'rgba(255,255,255,0.75)'}>
              {n}
            </text>
          </g>
        );
      })}
      <text y={-12} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={30} letterSpacing={3} fill="#fff" opacity={clamp(arcs * 2)}>
        6 STEPS
      </text>
      <text y={28} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={30} letterSpacing={3} fill="#fff" opacity={clamp(arcs * 2)}>
        EITHER WAY
      </text>
    </g>
  );
};

/** A glowing "note" orb that pulses while its tone plays. */
export const ToneOrb: React.FC<{x: number; y: number; s: number; on: number; label: string; color: string; t: number}> = ({x, y, s, on, label, color, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(s * 3)}>
    {on > 0.01 &&
      [0, 1, 2].map((k) => {
        const p = (((t * 2.4 + k / 3) % 1) + 1) % 1;
        return <circle key={k} r={90 + p * 120} fill="none" stroke={color} strokeWidth={10 * (1 - p)} opacity={on * (1 - p)} />;
      })}
    <circle r={mix(78, 96, on)} fill={on > 0.5 ? color : 'rgba(255,255,255,0.12)'} stroke={INK} strokeWidth={8} />
    <text y={22} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={64} fill={on > 0.5 ? INK : 'rgba(255,255,255,0.7)'}>
      {label}
    </text>
  </g>
);
