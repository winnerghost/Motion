import React from 'react';
import {clamp, mix, wobble} from '../lib/anim';
import {C, FONT_HEAD} from '../lib/theme';

/* Props for FACT #007 (Brazil nuts: more radioactive than bananas). Screen coordinates (inside <Svg>). */
const INK = '#120C33';
const RA = '#8DFF6A';

/** A Brazil nut in its shell: a rough, three-sided wedge. (x, y) = centre. glow 0..1 = radioactive aura. */
export const BrazilNut: React.FC<{x: number; y: number; s?: number; rot?: number; glow?: number; id?: string; t?: number}> = ({x, y, s = 1, rot = 0, glow = 0, id = 'bn', t = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={clamp(s * 4)}>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B07A4C" />
        <stop offset="0.55" stopColor="#7A4E2C" />
        <stop offset="1" stopColor="#4E2F18" />
      </linearGradient>
    </defs>
    {glow > 0.01 && <ellipse rx={150 + Math.sin(t * 6) * 6} ry={95 + Math.sin(t * 6) * 4} fill={RA} opacity={0.18 * glow} />}
    {glow > 0.01 && <ellipse rx={120} ry={72} fill={RA} opacity={0.14 * glow} />}
    <path d="M -110 22 C -80 -58 80 -58 110 22 C 60 52 -60 52 -110 22 Z" fill={`url(#${id}-g)`} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -96 18 C -40 -10 40 -10 96 18" stroke="#3B2312" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
    {[-60, -20, 20, 60].map((dx, i) => (
      <path key={i} d={`M ${dx - 8} ${-30 + Math.abs(dx) * 0.22} q 6 18 4 ${36 - Math.abs(dx) * 0.15}`} stroke="#3B2312" strokeWidth={3.5} fill="none" opacity={0.55} strokeLinecap="round" />
    ))}
    <path d="M -70 -20 C -30 -42 30 -42 70 -20" stroke="#D6A577" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
  </g>
);

/** The Brazil nut fruit: a hard round capsule. open 0..1 cuts it in half to show ~14 nuts packed like orange segments. */
export const NutPod: React.FC<{x: number; y: number; s?: number; open?: number; glow?: number; t?: number}> = ({x, y, s = 1, open = 0, glow = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(s * 4)}>
    {glow > 0.01 && <circle r={190 + Math.sin(t * 5) * 8} fill={RA} opacity={0.12 * glow} />}
    <circle r={150} fill="#6E4527" stroke={INK} strokeWidth={9} />
    <circle cx={-40} cy={-50} r={60} fill="#fff" opacity={0.08} />
    {open > 0.01 && (
      <g opacity={open}>
        <circle r={118} fill="#F0E0C8" stroke={INK} strokeWidth={6} />
        {Array.from({length: 14}, (_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / 14})`}>
            <path d="M 0 -18 L -26 -104 C -10 -116 10 -116 26 -104 Z" fill="#8A5A34" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
        <circle r={20} fill="#C9A57A" stroke={INK} strokeWidth={4} />
      </g>
    )}
    <rect x={-16} y={-176} width={32} height={34} rx={8} fill="#4E2F18" stroke={INK} strokeWidth={6} />
  </g>
);

/**
 * A Brazil nut tree, its roots spreading through the soil. (x, y) = base of the trunk at ground level.
 * roots 0..1 draws the roots; radium 0..1 sends glowing radium atoms from the soil up into the pods.
 */
export const NutTree: React.FC<{x: number; y: number; s?: number; t: number; roots: number; radium: number}> = ({x, y, s = 1, t, roots, radium}) => {
  const ROOTS = [
    'M 0 0 C -60 40 -200 60 -400 90',
    'M 0 0 C -40 80 -140 160 -300 260',
    'M 0 0 C -10 90 -30 200 -70 330',
    'M 0 0 C 20 90 60 200 120 320',
    'M 0 0 C 60 70 180 150 340 240',
    'M 0 0 C 70 30 220 50 420 70',
  ];
  const PODS: [number, number][] = [
    [-150, -660],
    [-40, -700],
    [90, -670],
    [190, -630],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* soil */}
      <rect x={-700} y={0} width={1400} height={600} fill="#3A2416" />
      <rect x={-700} y={0} width={1400} height={18} fill="#5C3A22" />
      {Array.from({length: 40}, (_, i) => (
        <circle key={i} cx={-640 + ((i * 197) % 1280)} cy={40 + ((i * 113) % 340)} r={4 + (i % 3) * 2} fill="#7A5236" opacity={0.6} />
      ))}
      {/* roots */}
      {ROOTS.map((d, i) => (
        <path key={i} d={d} stroke="#5A3A1E" strokeWidth={22 - i * 1.2} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(roots * 1.2 - i * 0.05)} />
      ))}
      {/* trunk + umbrella crown */}
      <path d="M -36 0 L -24 -560 L 24 -560 L 36 0 Z" fill="#6B4A30" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -24 -540 L -120 -640 M 24 -540 L 130 -630 M 0 -560 L 0 -680" stroke="#6B4A30" strokeWidth={18} strokeLinecap="round" />
      <path d="M -320 -640 C -320 -820 320 -820 320 -640 C 220 -600 -220 -600 -320 -640 Z" fill="#2F7A3E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -260 -690 C -160 -780 160 -780 260 -690" stroke="#4FA35F" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
      {PODS.map(([px, py], i) => (
        <g key={i} transform={`translate(${px} ${py + wobble(t, 0.5, i) * 3})`}>
          {radium > 0.01 && <circle r={42} fill={RA} opacity={0.25 * radium} />}
          <circle r={26} fill="#6E4527" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* radium climbing from the soil, through the roots and trunk, into the pods */}
      {radium > 0.01 &&
        Array.from({length: 12}, (_, i) => {
          const p = (((t * 0.35 + i / 12) % 1) + 1) % 1;
          const root = [-380, -280, -60, 110, 320, 400][i % 6];
          const depth = [80, 240, 300, 300, 220, 60][i % 6];
          const pod = PODS[i % PODS.length];
          let px: number;
          let py: number;
          if (p < 0.4) {
            const u = p / 0.4;
            px = mix(root, 0, u);
            py = mix(depth, 0, u) + Math.sin(u * Math.PI) * 10;
          } else if (p < 0.8) {
            const u = (p - 0.4) / 0.4;
            px = Math.sin(u * 8) * 6;
            py = mix(0, -560, u);
          } else {
            const u = (p - 0.8) / 0.2;
            px = mix(0, pod[0], u);
            py = mix(-560, pod[1], u);
          }
          return (
            <g key={i} transform={`translate(${px} ${py})`} opacity={radium * Math.min(1, p * 8, (1 - p) * 8 + 0.3)}>
              <circle r={17} fill={RA} stroke={INK} strokeWidth={4} />
              <text y={6} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={16} fill={INK}>
                Ra
              </text>
            </g>
          );
        })}
    </g>
  );
};

/** A person with a visible skeleton. (x, y) = feet centre. glow 0..1 lights the bones; ra 0..1 sends radium into them. */
export const Skeleton: React.FC<{x: number; y: number; s?: number; t: number; glow: number; ra: number}> = ({x, y, s = 1, t, glow, ra}) => {
  const bone = glow > 0.01 ? `rgba(${Math.round(mix(236, 141, glow))}, ${Math.round(mix(232, 255, glow))}, ${Math.round(mix(225, 106, glow))}, 1)` : '#ECE8E1';
  const spots: [number, number][] = [
    [0, -600],
    [-40, -470],
    [40, -470],
    [0, -380],
    [-120, -400],
    [120, -400],
    [-60, -150],
    [60, -150],
    [-62, -40],
    [62, -40],
    [0, -280],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* body outline */}
      <circle cx={0} cy={-610} r={76} fill="rgba(91,82,184,0.35)" stroke="#5B52B8" strokeWidth={6} />
      <path d="M -125 -510 Q 0 -545 125 -510 L 145 -240 Q 0 -215 -145 -240 Z" fill="rgba(91,82,184,0.35)" stroke="#5B52B8" strokeWidth={6} />
      <path d="M -125 -500 L -195 -280 M 125 -500 L 195 -280" stroke="rgba(91,82,184,0.45)" strokeWidth={58} strokeLinecap="round" />
      <path d="M -72 -240 L -82 0 M 72 -240 L 82 0" stroke="rgba(91,82,184,0.45)" strokeWidth={66} strokeLinecap="round" />
      {/* bones */}
      <g stroke={bone} strokeLinecap="round" fill="none" style={{filter: glow > 0.3 ? `drop-shadow(0 0 ${12 * glow}px ${RA})` : undefined}}>
        <circle cx={0} cy={-615} r={44} strokeWidth={10} />
        <path d="M 0 -568 L 0 -270" strokeWidth={12} strokeDasharray="14 6" />
        {[-500, -465, -430, -395, -360].map((ry) => (
          <path key={ry} d={`M -6 ${ry} C -80 ${ry - 6} -100 ${ry + 20} -96 ${ry + 32} M 6 ${ry} C 80 ${ry - 6} 100 ${ry + 20} 96 ${ry + 32}`} strokeWidth={7} />
        ))}
        <path d="M -110 -515 L 110 -515" strokeWidth={9} />
        <path d="M -118 -505 L -175 -390 L -196 -290 M 118 -505 L 175 -390 L 196 -290" strokeWidth={10} />
        <path d="M -70 -270 Q 0 -230 70 -270" strokeWidth={12} />
        <path d="M -60 -245 L -66 -125 L -76 -10 M 60 -245 L 66 -125 L 76 -10" strokeWidth={12} />
      </g>
      {ra > 0.01 &&
        spots.map(([sx, sy], i) => {
          const p = clamp(ra * 1.6 - i * 0.05);
          return p > 0.01 ? (
            <g key={i} transform={`translate(${mix(sx + (i % 2 ? 260 : -260), sx, p)} ${mix(sy - 200, sy, p)})`} opacity={p}>
              <circle r={14 + Math.sin(t * 6 + i) * 2} fill={RA} stroke={INK} strokeWidth={3} />
            </g>
          ) : null;
        })}
    </g>
  );
};

/** A bulging bag of Brazil nuts. (x, y) = bottom centre. */
export const NutBag: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wobble(t, 0.6, 'bag') * 2})`} opacity={clamp(s * 4)}>
    <path d="M -170 0 C -200 -120 -180 -300 -150 -380 L 150 -380 C 180 -300 200 -120 170 0 Z" fill="#E8D3A8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -150 -380 L -130 -430 L 130 -430 L 150 -380" fill="#D9C08E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-120} y={-270} width={240} height={110} rx={14} fill={C.yellow} stroke={INK} strokeWidth={6} />
    <text y={-224} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={30} fill={INK}>
      BRAZIL
    </text>
    <text y={-186} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={30} fill={INK}>
      NUTS
    </text>
    <text y={-110} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={24} fill={INK} opacity={0.7}>
      FAMILY SIZE
    </text>
  </g>
);
