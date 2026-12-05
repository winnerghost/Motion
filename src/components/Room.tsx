import React from 'react';
import {clamp, mix} from '../lib/anim';
import {C, FONT_DISPLAY, FONT_HEAD} from '../lib/theme';

/* Pip's studio: a real-world room for the "What would you do?" series (1080x1920 screen space). */

const INK = '#120C33';
const EMOJI = '"Noto Color Emoji"';

/** The room behind Pip: night window, neon sign, shelf, ring light. */
export const PipRoom: React.FC<{t: number; dim?: number; neon?: number}> = ({t, dim = 0, neon = 1}) => {
  const flick = 0.9 + 0.1 * Math.sin(t * 37) * Math.sin(t * 13);
  const lights = Array.from({length: 26}, (_, i) => ({x: 92 + ((i * 53) % 300), y: 640 + ((i * 97) % 190), on: (i * 7) % 5 !== 0}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A3352" />
          <stop offset="0.75" stopColor="#3B3F66" />
          <stop offset="1" stopColor="#2B2A4C" />
        </linearGradient>
        <radialGradient id="lamp" cx="0.82" cy="0.28" r="0.6">
          <stop offset="0" stopColor="#FFB36B" stopOpacity="0.38" />
          <stop offset="1" stopColor="#FFB36B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1338" />
          <stop offset="1" stopColor="#3A2B6B" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A3D35" />
          <stop offset="1" stopColor="#3A2622" />
        </linearGradient>
        <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#wall)" />
      {/* subtle wall panels */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 270} y={0} width={2} height={1520} fill="#000" opacity={0.08} />
      ))}
      {/* window with a night city */}
      <g>
        <rect x={60} y={430} width={380} height={470} rx={18} fill="url(#sky)" stroke="#1B1733" strokeWidth={18} />
        <circle cx={360} cy={510} r={34} fill="#FFF3C9" opacity={0.95} />
        <circle cx={374} cy={500} r={30} fill="#16163F" opacity={0.6} />
        {[
          [70, 700, 70, 200],
          [140, 650, 90, 250],
          [235, 720, 60, 180],
          [300, 620, 80, 280],
          [380, 690, 60, 210],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={i % 2 ? '#1D1A45' : '#23204F'} />
        ))}
        {lights.map((l, i) =>
          l.on ? <rect key={i} x={l.x} y={l.y} width={10} height={14} rx={2} fill="#FFD27A" opacity={0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + t * 0.3))} /> : null,
        )}
        <line x1={250} y1={430} x2={250} y2={900} stroke="#1B1733" strokeWidth={12} />
        <line x1={60} y1={665} x2={440} y2={665} stroke="#1B1733" strokeWidth={12} />
        <rect x={40} y={890} width={420} height={26} rx={8} fill="#1B1733" />
      </g>
      {/* neon sign */}
      <g filter="url(#neon)" opacity={flick * neon}>
        <text x={835} y={560} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={150} fill="none" stroke={C.cyan} strokeWidth={7}>
          PIP
        </text>
        <path d="M 770 610 L 770 680 L 830 645 Z" fill="none" stroke={C.pink} strokeWidth={6} strokeLinejoin="round" />
        <text x={850} y={660} fontFamily={FONT_HEAD} fontWeight={800} fontSize={34} fill={C.pink} letterSpacing={4}>
          EXPLAINS
        </text>
      </g>
      {/* shelf */}
      <g>
        <rect x={640} y={900} width={380} height={18} rx={6} fill="#6B4A3A" />
        <rect x={660} y={820} width={26} height={80} fill={C.yellow} />
        <rect x={690} y={835} width={22} height={65} fill={C.pink} />
        <rect x={716} y={812} width={28} height={88} fill={C.cyan} />
        <rect x={748} y={840} width={20} height={60} transform="rotate(12 758 870)" fill={C.lime} />
        <path d="M 870 900 L 860 850 L 930 850 L 920 900 Z" fill="#C8643C" />
        {[-30, 0, 30].map((a) => (
          <ellipse key={a} cx={895} cy={815} rx={14} ry={42} transform={`rotate(${a + Math.sin(t * 1.2) * 3} 895 850)`} fill="#3FAE6A" />
        ))}
        <path d="M 960 900 L 960 870 L 950 850 L 1000 850 L 990 870 L 990 900 Z" fill={C.yellow} />
        <rect x={963} y={880} width={24} height={6} fill="#B98B1E" />
      </g>
      {/* ring light */}
      <g>
        <line x1={150} y1={1180} x2={150} y2={1600} stroke="#1B1733" strokeWidth={12} />
        <circle cx={150} cy={1120} r={84} fill="none" stroke="#FFF7E6" strokeWidth={20} opacity={0.95} />
        <circle cx={150} cy={1120} r={84} fill="none" stroke="#FFF7E6" strokeWidth={46} opacity={0.18} />
      </g>
      {/* floor */}
      <rect x={0} y={1520} width={1080} height={400} fill="url(#floor)" />
      <rect x={0} y={1520} width={1080} height={10} fill="#000" opacity={0.25} />
      <rect width={1080} height={1920} fill="url(#lamp)" />
      {dim > 0 && <rect width={1080} height={1920} fill="#06041A" opacity={dim} />}
    </svg>
  );
};

/** The desk in front of Pip (draw AFTER Pip). */
export const Desk: React.FC<{t: number; y?: number}> = ({t, y = 1700}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {/* mic on a boom arm */}
    <g>
      <path d={`M 1080 ${y - 260} L 930 ${y - 330} L 820 ${y - 250}`} stroke="#1B1733" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={770} y={y - 300} width={64} height={120} rx={30} transform={`rotate(-28 802 ${y - 240})`} fill="#2B2747" stroke={INK} strokeWidth={6} />
      <rect x={778} y={y - 290} width={48} height={60} rx={22} transform={`rotate(-28 802 ${y - 240})`} fill="#4A4570" />
    </g>
    <rect x={-20} y={y} width={1120} height={1920 - y} fill="#7A4E33" />
    <rect x={-20} y={y} width={1120} height={26} fill="#9A6644" />
    <rect x={-20} y={y + 26} width={1120} height={10} fill="#000" opacity={0.2} />
    {/* mug */}
    <g transform={`translate(190 ${y - 70})`}>
      <rect x={0} y={0} width={80} height={90} rx={14} fill="#F4F0FF" stroke={INK} strokeWidth={6} />
      <path d="M 80 20 Q 112 22 110 48 Q 108 72 80 70" stroke={INK} strokeWidth={8} fill="none" />
      <text x={40} y={60} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={34} fill={C.orange}>
        P
      </text>
      {[0, 1].map((k) => {
        const p = (((t * 0.5 + k / 2) % 1) + 1) % 1;
        return <path key={k} d={`M ${28 + k * 22} -10 q 10 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.35 * (1 - p)} transform={`translate(0 ${-p * 30})`} />;
      })}
    </g>
    {/* keyboard */}
    <rect x={380} y={y + 50} width={320} height={60} rx={12} fill="#2B2747" />
    {Array.from({length: 12}, (_, i) => (
      <rect key={i} x={396 + i * 25} y={y + 62} width={18} height={14} rx={3} fill="#4A4570" />
    ))}
  </svg>
);

/** A phone Pip holds (pass as `holding`, Pip body coordinates). */
export const HandPhone: React.FC<{x?: number; y?: number; rot?: number; glow?: number}> = ({x = 70, y = 30, rot = -8, glow = 0.6}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow > 0 && <rect x={-70} y={-120} width={140} height={240} rx={40} fill={C.cyan} opacity={0.18 * glow} />}
    <rect x={-52} y={-96} width={104} height={192} rx={22} fill="#1B1733" stroke={INK} strokeWidth={6} />
    <rect x={-44} y={-84} width={88} height={168} rx={14} fill="#E9F6FF" />
    <rect x={-34} y={-60} width={50} height={14} rx={7} fill="#B8C4FF" />
    <rect x={-14} y={-36} width={50} height={14} rx={7} fill={C.lime} />
  </g>
);

/** Sweat drops (Pip body coordinates). */
export const Sweat: React.FC<{t: number; amount: number}> = ({t, amount}) =>
  amount > 0.01 ? (
    <g opacity={clamp(amount * 2)}>
      {[
        [150, -150, 0],
        [-160, -120, 0.4],
        [175, -60, 0.75],
      ].map(([x, y, ph], i) => {
        const p = (((t * 1.3 + ph) % 1) + 1) % 1;
        return <path key={i} d="M 0 -22 C 12 -4 16 6 0 16 C -16 6 -12 -4 0 -22 Z" transform={`translate(${x} ${y + p * 60}) scale(${1.2 * amount})`} fill="#9FE8FF" stroke={INK} strokeWidth={4} opacity={1 - p} />;
      })}
    </g>
  ) : null;

export type Msg = {
  from: 'me' | 'them';
  text: string;
  /** seconds: when it appears */
  at: number;
  /** when it turns into "This message was deleted" */
  deletedAt?: number;
};

/** A chat screen on a big phone (generic messenger, not any real app). */
export const ChatPhone: React.FC<{
  x: number;
  y: number;
  s: number;
  t: number;
  name: string;
  avatar: string;
  msgs: Msg[];
  /** "Delivered" under my last message, highlighted while hl > 0 */
  status?: string;
  statusHl?: number;
  typingFrom?: number;
  typingTo?: number;
  width?: number;
  height?: number;
  rot?: number;
}> = ({x, y, s, t, name, avatar, msgs, status, statusHl = 0, typingFrom, typingTo, width = 760, height = 900, rot = 0}) => {
  if (s <= 0.001) return null;
  const shown = msgs.filter((m) => t >= m.at);
  const typing = typingFrom !== undefined && t >= typingFrom && (typingTo === undefined || t < typingTo);
  const lastMine = [...shown].reverse().find((m) => m.from === 'me');
  return (
    <div style={{position: 'absolute', left: x, top: y, width, height, transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`, opacity: clamp(s * 2)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 70, background: '#15122B', boxShadow: '0 40px 120px rgba(0,0,0,0.55), 0 0 0 6px #2E2A55'}} />
      <div style={{position: 'absolute', inset: 18, borderRadius: 54, overflow: 'hidden', background: '#ECE9F7', display: 'flex', flexDirection: 'column'}}>
        <div style={{height: 132, flex: '0 0 132px', background: '#5B4BD6', display: 'flex', alignItems: 'center', gap: 22, padding: '30px 30px 0'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontSize: 44, color: '#fff'}}>‹</div>
          <div style={{width: 72, height: 72, borderRadius: 99, background: C.yellow, display: 'grid', placeItems: 'center', fontFamily: `${FONT_DISPLAY}, ${EMOJI}`, fontSize: 40}}>{avatar}</div>
          <div>
            <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 38, color: '#fff', lineHeight: 1.05}}>{name}</div>
            <div style={{fontFamily: FONT_HEAD, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.8)'}}>{typing ? 'typing…' : 'online'}</div>
          </div>
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, padding: '20px 26px 30px'}}>
          {shown.slice(-6).map((m, i) => {
            const pop = clamp((t - m.at) / 0.18);
            const del = m.deletedAt !== undefined && t >= m.deletedAt;
            const mine = m.from === 'me';
            return (
              <div key={`${m.at}-${i}`} style={{alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '82%', transform: `scale(${mix(0.6, 1, pop)})`, transformOrigin: mine ? '100% 100%' : '0% 100%', opacity: pop}}>
                <div
                  style={{
                    background: del ? '#DCD8EC' : mine ? '#7B6CF6' : '#fff',
                    color: del ? '#7A7596' : mine ? '#fff' : '#1E1A3A',
                    fontFamily: `${FONT_HEAD}, ${EMOJI}`,
                    fontWeight: 600,
                    fontStyle: del ? 'italic' : 'normal',
                    fontSize: 44,
                    lineHeight: 1.18,
                    padding: '18px 26px',
                    borderRadius: 34,
                    borderBottomRightRadius: mine ? 10 : 34,
                    borderBottomLeftRadius: mine ? 34 : 10,
                    boxShadow: '0 4px 14px rgba(40,30,90,0.12)',
                  }}
                >
                  {del ? '🚫 This message was deleted' : m.text}
                </div>
                {status && m === lastMine && (
                  <div style={{textAlign: 'right', marginTop: 6, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, color: statusHl > 0.01 ? '#E0336F' : '#8A84A8', transform: `scale(${1 + statusHl * 0.25})`, transformOrigin: '100% 0'}}>
                    {status}
                  </div>
                )}
              </div>
            );
          })}
          {typing && (
            <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 30, padding: '20px 26px', display: 'flex', gap: 10}}>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{width: 16, height: 16, borderRadius: 99, background: '#8A84A8', transform: `translateY(${Math.sin(t * 10 - k) * 5}px)`}} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** One big answer option: a lettered card. */
export const ChoiceCard: React.FC<{x: number; y: number; s: number; letter: string; text: string; color: string; pick?: number; dim?: number; rot?: number; width?: number}> = ({x, y, s, letter, text, color, pick = 0, dim = 0, rot = 0, width = 900}) =>
  s > 0.001 ? (
    <div style={{position: 'absolute', left: x, top: y, width, transform: `translate(-50%, -50%) scale(${s * (1 + pick * 0.06)}) rotate(${rot}deg)`, opacity: clamp(s * 2) * (1 - dim * 0.65), display: 'flex', alignItems: 'center', gap: 28, padding: '26px 34px', borderRadius: 44, background: color, border: '9px solid #120C33', boxShadow: `0 20px 60px ${color}55${pick > 0 ? `, 0 0 0 ${pick * 10}px #fff` : ''}`}}>
      <div style={{width: 120, height: 120, flex: '0 0 120px', borderRadius: 999, background: '#120C33', color, display: 'grid', placeItems: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84}}>{letter}</div>
      <div style={{fontFamily: `${FONT_DISPLAY}, ${EMOJI}`, fontWeight: 700, fontSize: 60, lineHeight: 1.05, color: '#120C33'}}>{text}</div>
    </div>
  ) : null;

/* ---------- Scene panel: a framed real-world moment above Pip's desk ---------- */

/** A rounded "story" frame with an SVG scene inside (viewBox 0 0 w h). */
export const ScenePanel: React.FC<{x: number; y: number; s: number; w?: number; h?: number; label?: string; labelColor?: string; children: React.ReactNode}> = ({x, y, s, w = 900, h = 760, label, labelColor = C.yellow, children}) =>
  s > 0.001 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translate(-50%, -50%) scale(${s})`, opacity: clamp(s * 2)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 50, overflow: 'hidden', border: '9px solid #120C33', boxShadow: '0 40px 120px rgba(0,0,0,0.55)', background: '#9ED8FF'}}>
        <svg width={w - 18} height={h - 18} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" style={{display: 'block'}}>
          {children}
        </svg>
      </div>
      {label && (
        <div style={{position: 'absolute', left: 28, top: -26, fontFamily: `${FONT_HEAD}, ${EMOJI}`, fontWeight: 800, fontSize: 32, letterSpacing: 3, color: INK, background: labelColor, padding: '8px 22px 9px', borderRadius: 999, border: '5px solid #120C33', whiteSpace: 'nowrap'}}>{label}</div>
      )}
    </div>
  ) : null;

/** Afternoon street: sky, shopfronts, lamp post, tree, pavement. For a 900x760 scene. */
export const StreetBG: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7CC8FF" />
        <stop offset="1" stopColor="#FFE2B8" />
      </linearGradient>
    </defs>
    <rect x={-400} y={0} width={1700} height={760} fill="url(#st-sky)" />
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${((t * 12 + k * 520) % 1300) - 300} ${60 + k * 50})`} opacity={0.9}>
        <ellipse cx={0} cy={0} rx={70} ry={26} fill="#fff" />
        <ellipse cx={40} cy={-14} rx={46} ry={26} fill="#fff" />
      </g>
    ))}
    {/* shopfronts */}
    {[
      {x: -300, w: 260, h: 380, c: '#F2A65A', aw: '#E4572E'},
      {x: -40, w: 300, h: 430, c: '#7DB9B6', aw: '#2E6F95'},
      {x: 260, w: 240, h: 360, c: '#F6D07A', aw: '#C8553D'},
      {x: 500, w: 300, h: 420, c: '#B79CED', aw: '#6A4C93'},
      {x: 800, w: 260, h: 390, c: '#9BD39B', aw: '#3E8E41'},
      {x: 1060, w: 280, h: 400, c: '#F2A65A', aw: '#E4572E'},
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={600 - b.h} width={b.w} height={b.h} fill={b.c} stroke="#120C33" strokeWidth={5} />
        {[0, 1].map((r) =>
          [0, 1, 2].map((cc) => <rect key={`${r}${cc}`} x={b.x + 22 + cc * ((b.w - 44) / 3)} y={600 - b.h + 26 + r * 70} width={(b.w - 44) / 3 - 14} height={46} rx={6} fill="#FFF6D8" opacity={0.85} />),
        )}
        {Array.from({length: 6}, (_, k) => (
          <path key={k} d={`M ${b.x + (k * b.w) / 6} 470 h ${b.w / 6} v 30 q ${-b.w / 12} 18 ${-b.w / 6} 0 z`} fill={k % 2 ? '#fff' : b.aw} stroke="#120C33" strokeWidth={3} />
        ))}
        <rect x={b.x + 20} y={512} width={b.w - 40} height={88} rx={6} fill="#CDEBFF" stroke="#120C33" strokeWidth={4} />
      </g>
    ))}
    {/* tree + lamp post */}
    <rect x={150} y={470} width={22} height={140} fill="#7A4E33" />
    <circle cx={161} cy={450} r={62} fill="#5DBB63" stroke="#120C33" strokeWidth={5} />
    <rect x={690} y={360} width={12} height={250} fill="#2B2747" />
    <rect x={672} y={340} width={48} height={32} rx={10} fill="#FFE08A" stroke="#120C33" strokeWidth={4} />
    {/* pavement */}
    <rect x={-400} y={600} width={1700} height={160} fill="#D9D4E8" />
    {Array.from({length: 12}, (_, k) => (
      <rect key={k} x={-400 + k * 150} y={600} width={4} height={160} fill="#B9B2D0" />
    ))}
    <rect x={-400} y={600} width={1700} height={8} fill="#B9B2D0" />
  </g>
);

/** A comic speech bubble (SVG). tail: which way the tail points (-1 left-down, 1 right-down). */
export const Bubble: React.FC<{x: number; y: number; s: number; text: string; tail?: -1 | 1; size?: number; color?: string}> = ({x, y, s, text, tail = -1, size = 34, color = '#fff'}) => {
  if (s <= 0.001) return null;
  const w = Math.max(120, text.length * size * 0.55 + 50);
  const h = size * 1.9;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(s * 2)}>
      <path d={`M ${tail * 20} ${h / 2 - 4} L ${tail * 50} ${h / 2 + 36} L ${tail * 60} ${h / 2 - 4} Z`} fill={color} stroke="#120C33" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} stroke="#120C33" strokeWidth={5} />
      <rect x={tail * 18 - 2} y={h / 2 - 12} width={46} height={12} fill={color} transform={tail < 0 ? 'translate(-42 0)' : undefined} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={`${FONT_HEAD}, ${EMOJI}`} fontWeight={800} fontSize={size} fill="#120C33">
        {text}
      </text>
    </g>
  );
};

/** A gold coin. */
export const Coin: React.FC<{x: number; y: number; r?: number; spin?: number}> = ({x, y, r = 26, spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(Math.cos(spin)))} 1)`}>
    <circle r={r} fill="#FFD84D" stroke="#120C33" strokeWidth={5} />
    <circle r={r * 0.65} fill="none" stroke="#C99A1A" strokeWidth={4} />
  </g>
);

/* ---------- Classroom (900x760 scene) ---------- */

/** Classroom wall, window, clock and chalkboard. `board` is the chalk text. */
export const ClassroomBG: React.FC<{t: number; board?: string[]}> = ({t, board = ['2x + 5 = ?', 'MONDAY 😩']}) => {
  const ang = (t * 6) % 360;
  return (
    <g>
      <rect x={-400} y={0} width={1700} height={760} fill="#EFE2C2" />
      <rect x={-400} y={430} width={1700} height={200} fill="#E2CFA6" />
      <rect x={-400} y={426} width={1700} height={10} fill="#C9B07E" />
      {/* window */}
      <g>
        <rect x={20} y={70} width={170} height={250} rx={10} fill="#9ED8FF" stroke="#7A4E33" strokeWidth={12} />
        <circle cx={150} cy={120} r={26} fill="#FFE66B" />
        <ellipse cx={80} cy={200} rx={50} ry={18} fill="#fff" opacity={0.9} />
        <rect x={20} y={192} width={170} height={8} fill="#7A4E33" />
        <rect x={101} y={70} width={8} height={250} fill="#7A4E33" />
      </g>
      {/* chalkboard */}
      <g>
        <rect x={230} y={50} width={640} height={300} rx={12} fill="#2F5D4A" stroke="#7A4E33" strokeWidth={16} />
        <rect x={250} y={340} width={600} height={14} rx={6} fill="#9A6644" />
        <rect x={300} y={330} width={40} height={10} rx={4} fill="#fff" />
        {board.map((line, i) => (
          <text key={i} x={550} y={168 + i * 82} textAnchor="middle" fontFamily={`${FONT_DISPLAY}, ${EMOJI}`} fontWeight={600} fontSize={62} fill="#F4F1E8" opacity={0.92}>
            {line}
          </text>
        ))}
        <path d="M 270 300 q 30 -30 60 0 t 60 0" stroke="#F4F1E8" strokeWidth={5} fill="none" opacity={0.6} />
      </g>
      {/* clock */}
      <g transform="translate(-60 120)">
        <circle r={44} fill="#fff" stroke="#120C33" strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-26} stroke="#120C33" strokeWidth={6} strokeLinecap="round" transform={`rotate(${ang / 12})`} />
        <line x1={0} y1={0} x2={0} y2={-34} stroke={C.red} strokeWidth={4} strokeLinecap="round" transform={`rotate(${ang})`} />
      </g>
      {/* floor */}
      <rect x={-400} y={630} width={1700} height={130} fill="#B98A5E" />
      <rect x={-400} y={630} width={1700} height={8} fill="#9A6E46" />
    </g>
  );
};

/** A school desk seen from the front (draw AFTER the seated character). (x, y) = middle of the desk top. */
export const SchoolDesk: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 220}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 + 14} y={10} width={10} height={130} fill="#5A4636" />
    <rect x={w / 2 - 24} y={10} width={10} height={130} fill="#5A4636" />
    <rect x={-w / 2 + 6} y={8} width={w - 12} height={80} rx={6} fill="#C98F5A" stroke="#120C33" strokeWidth={5} />
    <rect x={-w / 2} y={-8} width={w} height={22} rx={8} fill="#E0A96D" stroke="#120C33" strokeWidth={5} />
  </g>
);

/** Round glasses (Pip body coordinates, over the eyes at ±72, -48). */
export const Glasses: React.FC<{color?: string}> = ({color = '#120C33'}) => (
  <g>
    <circle cx={-72} cy={-48} r={68} fill="none" stroke={color} strokeWidth={12} />
    <circle cx={72} cy={-48} r={68} fill="none" stroke={color} strokeWidth={12} />
    <path d="M -10 -58 Q 0 -70 10 -58" stroke={color} strokeWidth={10} fill="none" />
    <circle cx={-72} cy={-48} r={62} fill="#fff" opacity={0.12} />
    <circle cx={72} cy={-48} r={62} fill="#fff" opacity={0.12} />
  </g>
);

/* ---------- Kitchen (900x760 scene) ---------- */

/** A cake on a plate. slices 0..1 = how much is left (1 whole, ~0.15 one slice, 0 crumbs). */
export const Cake: React.FC<{x: number; y: number; s?: number; left?: number}> = ({x, y, s = 1, left = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={92} ry={20} fill="#fff" stroke="#120C33" strokeWidth={5} />
    {left > 0.5 && (
      <g>
        <rect x={-70} y={-78} width={140} height={78} rx={10} fill="#FF8FB8" stroke="#120C33" strokeWidth={5} />
        <rect x={-70} y={-48} width={140} height={14} fill="#FFF2D6" />
        <path d="M -70 -70 q 12 18 24 0 q 12 18 24 0 q 12 18 24 0 q 12 18 24 0 q 12 18 24 0 q 12 18 22 0 v -10 h -140 z" fill="#FFF2D6" stroke="#120C33" strokeWidth={4} />
        <circle cx={0} cy={-92} r={13} fill={C.red} stroke="#120C33" strokeWidth={4} />
      </g>
    )}
    {left > 0.05 && left <= 0.5 && (
      <g>
        <path d="M -40 0 L 40 0 L 30 -64 Z" fill="#FF8FB8" stroke="#120C33" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -24 -20 L 34 -20" stroke="#FFF2D6" strokeWidth={10} />
        <circle cx={30} cy={-74} r={10} fill={C.red} stroke="#120C33" strokeWidth={4} />
      </g>
    )}
    {left <= 0.05 &&
      [-40, -18, 6, 26, 44].map((cx, i) => <circle key={i} cx={cx} cy={-2 - (i % 2) * 6} r={5} fill="#C98F5A" />)}
  </g>
);

/** Kitchen: tiled wall, window, cabinets, counter, fridge (door opens with `fridgeOpen` 0..1). */
export const KitchenBG: React.FC<{t: number; fridgeOpen?: number; slice?: boolean}> = ({t, fridgeOpen = 0, slice = true}) => (
  <g>
    <rect x={-400} y={0} width={1700} height={760} fill="#DDF3EA" />
    {Array.from({length: 18}, (_, i) =>
      Array.from({length: 4}, (_, j) => <rect key={`${i}-${j}`} x={240 + i * 40} y={300 + j * 40} width={38} height={38} fill="#fff" opacity={0.5} />),
    )}
    {/* window */}
    <rect x={560} y={60} width={220} height={200} rx={10} fill="#9ED8FF" stroke="#7A4E33" strokeWidth={12} />
    <circle cx={720} cy={110} r={24} fill="#FFE66B" />
    <rect x={664} y={60} width={10} height={200} fill="#7A4E33" />
    <path d={`M 560 60 q 30 ${90 + Math.sin(t) * 4} 0 200`} fill="#FF8FB8" opacity={0.85} />
    <path d={`M 780 60 q -30 ${90 + Math.sin(t + 1) * 4} 0 200`} fill="#FF8FB8" opacity={0.85} />
    {/* upper cabinets */}
    <rect x={250} y={40} width={280} height={170} rx={10} fill="#E0A96D" stroke="#120C33" strokeWidth={5} />
    <line x1={390} y1={40} x2={390} y2={210} stroke="#120C33" strokeWidth={4} />
    <circle cx={375} cy={180} r={7} fill="#120C33" />
    <circle cx={405} cy={180} r={7} fill="#120C33" />
    <rect x={810} y={40} width={200} height={170} rx={10} fill="#E0A96D" stroke="#120C33" strokeWidth={5} />
    {/* counter */}
    <rect x={240} y={470} width={1000} height={290} fill="#C98F5A" stroke="#120C33" strokeWidth={5} />
    <rect x={230} y={455} width={1020} height={26} rx={8} fill="#F2EBDD" stroke="#120C33" strokeWidth={5} />
    {[0, 1, 2, 3].map((k) => (
      <g key={k}>
        <rect x={262 + k * 170} y={500} width={150} height={230} rx={8} fill="#D9A06A" stroke="#120C33" strokeWidth={4} />
        <circle cx={262 + k * 170 + 130} cy={560} r={7} fill="#120C33" />
      </g>
    ))}
    {/* fridge */}
    <g>
      <rect x={20} y={130} width={210} height={580} rx={22} fill="#F4F6FF" stroke="#120C33" strokeWidth={6} />
      {fridgeOpen > 0.02 && (
        <g>
          <rect x={30} y={140} width={190} height={560} rx={16} fill="#FFFBE0" />
          <rect x={30} y={300} width={190} height={8} fill="#C9D6F0" />
          <rect x={30} y={470} width={190} height={8} fill="#C9D6F0" />
          {slice && <Cake x={125} y={296} s={0.75} left={0.2} />}
          <rect x={60} y={420} width={40} height={50} rx={8} fill="#9FE8FF" />
          <rect x={140} y={430} width={50} height={40} rx={8} fill={C.lime} />
        </g>
      )}
      {/* the door swings open towards us (squashes horizontally) */}
      <g transform={`translate(230 0) scale(${1 - 1.6 * fridgeOpen} 1) translate(-230 0)`}>
        <rect x={20} y={130} width={210} height={580} rx={22} fill="#F4F6FF" stroke="#120C33" strokeWidth={6} />
        <line x1={20} y1={330} x2={230} y2={330} stroke="#120C33" strokeWidth={5} />
        <rect x={190} y={200} width={14} height={90} rx={7} fill="#B9C2E0" stroke="#120C33" strokeWidth={4} />
        <rect x={190} y={380} width={14} height={110} rx={7} fill="#B9C2E0" stroke="#120C33" strokeWidth={4} />
        <circle cx={70} cy={190} r={16} fill={C.yellow} stroke="#120C33" strokeWidth={4} />
        <rect x={100} y={176} width={40} height={30} rx={6} fill={C.pink} stroke="#120C33" strokeWidth={4} />
      </g>
    </g>
    {/* floor */}
    <rect x={-400} y={710} width={1700} height={60} fill="#B98A5E" />
  </g>
);

/** Mom's hair bun and apron (Pip body coordinates; pass as `holding`). */
export const MomLook: React.FC<{hair?: string; apron?: string}> = ({hair = '#5A2E86', apron = '#FFF4E0'}) => (
  <g>
    <circle cx={0} cy={-226} r={52} fill={hair} stroke="#120C33" strokeWidth={8} />
    <path d="M -150 -150 Q 0 -250 150 -150 Q 120 -190 0 -205 Q -120 -190 -150 -150 Z" fill={hair} />
    <path d="M -110 70 L 110 70 L 130 200 Q 0 225 -130 200 Z" fill={apron} stroke="#120C33" strokeWidth={7} strokeLinejoin="round" />
    <path d="M -60 120 h 120 v 50 h -120 z" fill="none" stroke={C.pink} strokeWidth={6} />
  </g>
);

/** Crumbs around the mouth (Pip body coordinates). */
export const Crumbs: React.FC<{amount?: number}> = ({amount = 1}) =>
  amount > 0.01 ? (
    <g opacity={amount}>
      {[
        [-62, 70, 9],
        [-40, 92, 7],
        [58, 74, 8],
        [72, 96, 6],
        [-8, 112, 7],
        [30, 104, 5],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#C98F5A" stroke="#7A4E33" strokeWidth={2} />
      ))}
      <path d="M -30 84 q 30 16 60 0" stroke="#FF8FB8" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.8} />
    </g>
  ) : null;
