import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/wwyd02/timing.json';
import {Pip, PipPalette, PipPose} from '../../character/Pip';
import {Grain} from '../../components/Background';
import {Captions, TitleChip} from '../../components/Hud';
import {Pill} from '../../components/Props';
import {Bubble, ChoiceCard, Coin, Desk, PipRoom, ScenePanel, StreetBG, Sweat} from '../../components/Room';
import {clamp, ease, FPS, mix, prog, springAt} from '../../lib/anim';
import {Cue, envAt, shotStyle, SoundDesign, Stage, Svg, cam} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * WHAT WOULD YOU DO? #2 — you waved back at someone who was waving at the person behind you.
 * Pip at his desk narrates; the moment plays out in a street "story panel" where a mini Pip is
 * "you", with a teal stranger, a purple person behind, and two bystanders. A or B, a 1.4-second
 * ticking pick beat (scripts/insert_pause.py), then both endings.
 */

const words = timing.words;
const chunks = timing.chunks;
const env = timing.env;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const word = (w: string, nth = 1) => {
  let n = 0;
  for (const x of words) {
    if (norm(x.text) === norm(w) && ++n === nth) return x;
  }
  throw new Error(`WWYD02: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const WWYD02_DURATION = Math.ceil((timing.duration + 0.5) * FPS);
const END = WWYD02_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  waves: at('waves'),
  waveBack: at('wave'),
  big: at('big'),
  realize: at('realize'),
  behind: at('behind'),
  everyone: at('everyone'),
  what: at('what'),
  optA: at('a'),
  optB: at('b'),
  pick: at('pick'),
  three: at('three'),
  two: at('two'),
  one: at('one', 2),
  pause: word('one', 2).end + 0.25,
  aStart: at('option'),
  stretch: at('stretch', 2),
  looking: at('looking'),
  keep: at('keep'),
  workout: at('workout'),
  coin: at('coin'),
  bStart: at('option', 2),
  walk: at('walk', 2),
  hi: at('hi', 2),
  um: at('um'),
  notYet: at('not'),
  congrats: at('congrats'),
  so: at('so', 3),
  comment: at('comment'),
  secret: at('secret'),
};

/* the cast (Pip's world, different colours, no antennas) */
const TEAL: Partial<PipPalette> = {bodyHi: '#A6F5E8', body: '#3CCFB8', bodyLo: '#178A80', limb: '#2DB8A3', foot: '#147067', brow: '#0E4F4A', belly: '#D2FFF7', lid: '#55DCC6', ink: '#123042'};
const PURPLE: Partial<PipPalette> = {bodyHi: '#F3C2FF', body: '#C27CFF', bodyLo: '#7E3BC9', limb: '#B060F0', foot: '#6E30B5', brow: '#43186F', belly: '#F2DEFF', lid: '#CC8BFF'};
const GREEN: Partial<PipPalette> = {bodyHi: '#C9F7A0', body: '#7BD658', bodyLo: '#3F9A2F', limb: '#6CC84B', foot: '#3A8A2A', brow: '#24561A', belly: '#E8FFD6', lid: '#8BE06A'};
const YELLOW: Partial<PipPalette> = {bodyHi: '#FFF1A6', body: '#FFD54A', bodyLo: '#D99A12', limb: '#F2C232', foot: '#C98A0E', brow: '#7A5208', belly: '#FFF8D9', lid: '#FFDE6A'};

const BigText: React.FC<{x: number; y: number; s: number; text: string; color?: string; size?: number; rot?: number}> = ({x, y, s, text, color = C.yellow, size = 110, rot = -3}) =>
  s > 0.001 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
        opacity: clamp(s * 2),
        fontFamily: `${FONT_DISPLAY}, "Noto Color Emoji"`,
        fontWeight: 700,
        fontSize: size,
        color,
        WebkitTextStroke: `${Math.round(size * 0.15)}px #120C33`,
        paintOrder: 'stroke fill',
        whiteSpace: 'pre',
        textAlign: 'center',
        lineHeight: 1.02,
      }}
    >
      {text}
    </div>
  ) : null;

const win = (t: number, a: number, b: number) => springAt(t, a, {damping: 11, stiffness: 220}) * (1 - ease.in(prog(t, b - 0.2, b)));
const wave = (t: number, hz = 3.2) => Math.sin(t * Math.PI * 2 * hz);

/* ---------- Pip at his desk (always on screen) ---------- */
const PipDesk: React.FC<{t: number}> = ({t}) => {
  const cringe = ease.out(prog(t, A.behind - 0.1, A.behind + 0.2)) * (1 - ease.inOut(prog(t, A.what - 0.3, A.what + 0.1)));
  const deciding = t > A.pick && t < A.aStart;
  const laughA = t > A.keep && t < A.bStart ? 1 : 0;
  const smug = t > A.notYet - 0.05 && t < A.so - 0.1;
  const cta = t > A.so - 0.1;
  const look = deciding ? (Math.floor((t - A.pick) * 1.6) % 2 ? 0.7 : -0.7) : 0;
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1860,
    scale: 1.0,
    lookX: look,
    lookY: t < A.what ? -0.45 : -0.1,
    lid: smug ? 0.3 : cringe > 0.5 ? 0.15 : 0,
    happyEyes: laughA * 0.9 + (t > A.big && t < A.realize ? 0.8 : 0),
    browL: cringe > 0.3 ? 0.95 : smug ? 0.4 : 0.6,
    browR: cringe > 0.3 ? 0.95 : smug ? 0.85 : 0.6,
    browAngry: cringe > 0.3 ? -0.7 : 0,
    smile: cringe > 0.3 ? -0.5 : laughA ? 0.9 : smug || cta ? 0.6 : 0.5,
    smirk: smug || cta ? 0.45 : 0,
    mouthOpen: laughA * 0.35 + cringe * 0.2,
    talk: talkAt(t) * 0.9,
    handL: cringe > 0.5 && t > A.everyone ? [-60, -50] : t < A.realize ? [-212, 100] : cta ? [-230, -90] : [-212, 100],
    handR: cringe > 0.5 && t > A.everyone ? [60, -50] : t < A.realize ? [215 + wave(t) * 25, -150] : cta ? [230, -90] : [212, 100],
    tilt: laughA ? Math.sin(t * 18) * 4 : 0,
    antennaGlow: 0.6 + cringe * 0.4,
    blush: 0.35 + cringe * 0.6,
  };
  return (
    <Svg>
      <Pip id="pip" t={t} pose={pose} holding={<Sweat t={t} amount={cringe} />} />
    </Svg>
  );
};

/* ---------- the street moment (hook) ---------- */
const StreetHook: React.FC<{t: number}> = ({t}) => {
  const reveal = ease.inOut(prog(t, A.behind - 0.15, A.behind + 0.5));
  const z = mix(1.28, 1.0, reveal);
  const fx = mix(540, 450, reveal);
  const youWave = t > A.waveBack - 0.05 && t < A.realize + 0.2;
  const frozen = t > A.realize + 0.2;
  const shock = ease.out(prog(t, A.behind, A.behind + 0.25));
  const stare = springAt(t, A.everyone - 0.05, {damping: 10});
  const q = springAt(t, A.realize, {damping: 9, stiffness: 240}) * (1 - ease.in(prog(t, A.behind - 0.1, A.behind + 0.05)));
  return (
    <g transform={`translate(${450 - fx * z} ${650 - 650 * z}) scale(${z})`}>
      <StreetBG t={t} />
      {/* bystanders */}
      {[
        {x: 255, pal: GREEN, id: 'by1', s: 0.2},
        {x: 870, pal: YELLOW, id: 'by2', s: 0.22},
      ].map((b) => (
        <g key={b.id}>
          <Pip id={b.id} t={t + b.x} antenna={false} palette={b.pal} pose={{x: b.x, y: 615, scale: b.s, lookX: stare > 0.5 ? (b.x < 360 ? 0.8 : -0.8) : 0, lookY: 0.2, smile: stare > 0.5 ? 0.6 : 0.2, mouthOpen: stare * 0.3, browL: 0.8, browR: 0.8}} />
          {stare > 0.01 && (
            <text x={b.x} y={450} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={56} opacity={clamp(stare * 2)} transform={`translate(0 ${(1 - stare) * 30})`}>
              👀
            </text>
          )}
        </g>
      ))}
      {/* the person behind you */}
      <Pip id="behind" t={t + 0.4} antenna={false} palette={PURPLE} pose={{x: 110, y: 690, scale: 0.46, lookX: 0.8, smile: 0.9, happyEyes: 0.6, handR: [205 + wave(t + 0.2) * 30, -170], handL: [-212, 110], browL: 0.7, browR: 0.7}} />
      {/* the stranger, waving (at them, not you) */}
      <Pip id="stranger" t={t + 0.9} antenna={false} palette={TEAL} pose={{x: 720, y: 690, scale: 0.5, lookX: reveal > 0.5 ? -1 : -0.6, lookY: reveal > 0.5 ? 0 : 0.1, smile: 0.9, happyEyes: 0.3, handL: [-205 + wave(t) * 30, -170], handR: [212, 110], browL: 0.6, browR: 0.6}} />
      {/* you */}
      <Pip
        id="you"
        t={t}
        pose={{
          x: 360,
          y: 705,
          scale: 0.5,
          lookX: frozen ? (reveal > 0.5 ? -0.9 : 0.4) : 0.7,
          lookY: 0,
          smile: frozen ? mix(0.9, -0.3, shock) : 0.9,
          happyEyes: t > A.big && !frozen ? 0.9 : 0,
          mouthOpen: shock * 0.5,
          browL: frozen ? 0.95 : 0.6,
          browR: frozen ? 0.95 : 0.6,
          browAngry: shock * -0.6,
          blush: 0.3 + stare * 0.7,
          handR: youWave ? [210 + wave(t, 3.6) * 34, -175] : frozen ? [210, -175] : [212, 110],
          antennaGlow: 0.8,
        }}
        holding={<Sweat t={t} amount={stare} />}
      />
      <text x={360} y={300} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={110} fill="#fff" stroke="#120C33" strokeWidth={12} paintOrder="stroke" opacity={clamp(q * 2)} transform={`translate(0 ${(1 - q) * 20})`}>
        ?
      </text>
      {reveal > 0.3 && t < A.what && (
        <g opacity={clamp((reveal - 0.3) * 3)}>
          <path d="M 640 360 Q 420 250 180 360" stroke="#120C33" strokeWidth={10} fill="none" strokeDasharray="22 16" strokeDashoffset={-t * 80} />
          <path d="M 180 360 l 34 -6 l -14 30 z" fill="#120C33" />
        </g>
      )}
      {/* "YOU" tag before the reveal */}
      <g opacity={1 - clamp((t - A.realize) * 3)}>
        <rect x={310} y={330} width={100} height={46} rx={23} fill={C.yellow} stroke="#120C33" strokeWidth={5} />
        <text x={360} y={364} textAnchor="middle" fontFamily={FONT_HEAD} fontWeight={800} fontSize={30} fill="#120C33">
          YOU
        </text>
      </g>
    </g>
  );
};

/* ---------- Option A: stretch → workout → a coin ---------- */
const StreetA: React.FC<{t: number}> = ({t}) => {
  const stretch = t > A.stretch - 0.1;
  const side = t > A.keep - 0.1;
  const jj = t > A.workout - 0.2;
  const ph = (t * 2.4) % 1;
  const up = jj ? ph < 0.5 : true;
  const reps = jj ? Math.floor((t - A.workout + 0.2) * 2.4) + 1 : 0;
  const coinT = prog(t, A.coin - 0.1, A.coin + 0.6);
  const watch = t > A.looking - 0.2;
  const you: Partial<PipPose> = {
    x: 330,
    y: 705 - (jj ? Math.max(0, Math.sin(ph * Math.PI * 2)) * 40 : 0),
    scale: 0.5,
    lookX: 0.6,
    smile: jj ? 0.6 : 0.3,
    mouthW: 0.8,
    browL: 0.8,
    browR: 0.8,
    browAngry: jj ? 0.3 : 0,
    happyEyes: 0,
    lid: jj ? 0.3 : 0,
    tilt: side && !jj ? Math.sin(t * 3) * 14 : 0,
    blush: 0.7,
    handL: !stretch ? [-212, 110] : up ? [-130, -270] : [-250, 40],
    handR: !stretch ? [210, -175] : up ? [130, -270] : [250, 40],
    squash: jj ? (up ? 1.08 : 0.92) : 1,
    antennaGlow: 0.8,
  };
  return (
    <g>
      <StreetBG t={t} />
      <Pip id="aBehind" t={t + 0.4} antenna={false} palette={PURPLE} pose={{x: 780, y: 690, scale: 0.44, lookX: -0.9, smile: watch ? 0.1 : 0.6, mouthOpen: watch ? 0.25 : 0, browL: 0.9, browR: 0.9}} />
      <Pip id="aStranger" t={t + 0.9} antenna={false} palette={TEAL} pose={{x: 620, y: 690, scale: 0.48, lookX: -0.9, smile: watch ? 0.1 : 0.5, mouthOpen: watch ? 0.3 : 0, browL: 0.9, browR: 0.9}} />
      {/* the hat */}
      <g transform="translate(470 700)">
        <ellipse cx={0} cy={0} rx={70} ry={16} fill="#2B2747" stroke="#120C33" strokeWidth={5} />
        <path d="M -48 0 Q -46 -44 0 -46 Q 46 -44 48 0 Z" fill="#3D3470" stroke="#120C33" strokeWidth={5} />
      </g>
      <Pip id="aYou" t={t} pose={you} holding={<Sweat t={t} amount={jj ? 1 : 0.5} />} />
      {coinT > 0 && coinT < 1 && <Coin x={mix(900, 470, coinT)} y={700 - 60 - Math.sin(coinT * Math.PI) * 300} spin={t * 14} />}
      {t >= A.coin + 0.6 && (
        <g>
          <Coin x={470} y={672} spin={0.2} />
          <text x={470} y={560 - Math.min(40, (t - A.coin - 0.6) * 60)} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={54} fill={C.yellow} stroke="#120C33" strokeWidth={9} paintOrder="stroke" opacity={1 - clamp((t - A.coin - 1.6) * 2)}>
            +1
          </text>
        </g>
      )}
      {reps > 0 && (
        <g transform="translate(770 330)">
          <rect x={-110} y={-44} width={220} height={88} rx={44} fill={C.lime} stroke="#120C33" strokeWidth={6} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={50} fill="#120C33">
            REP {reps}
          </text>
        </g>
      )}
    </g>
  );
};

/* ---------- Option B: say hi anyway → new best friend ---------- */
const StreetB: React.FC<{t: number}> = ({t}) => {
  const walk = ease.inOut(prog(t, A.walk - 0.1, A.walk + 1.0));
  const walking = walk > 0 && walk < 1;
  const friends = t > A.congrats - 0.1;
  const jump = friends ? Math.max(0, Math.sin((t - A.congrats) * 9)) * 50 : 0;
  return (
    <g>
      <StreetBG t={t} />
      <Pip id="bBehind" t={t + 0.4} antenna={false} palette={PURPLE} pose={{x: 800, y: 690 - jump * 0.8, scale: 0.44, lookX: -0.9, smile: friends ? 0.9 : 0.4, happyEyes: friends ? 0.8 : 0, handL: friends ? [-180, -200] : [-212, 110], handR: friends ? [180, -200] : [212, 110], browL: 0.7, browR: 0.7}} />
      <Pip id="bStranger" t={t + 0.9} antenna={false} palette={TEAL} pose={{x: 650, y: 690 - jump, scale: 0.48, lookX: -0.9, smile: friends ? 0.9 : t > A.um - 0.1 ? -0.1 : 0.4, happyEyes: friends ? 0.8 : 0, browL: t > A.um - 0.1 && !friends ? 0.95 : 0.6, browR: 0.6, browAngry: t > A.um && !friends ? -0.3 : 0, handL: friends ? [-180, -200] : [-212, 110], handR: friends ? [180, -200] : [212, 110], talk: t > A.um && t < A.notYet - 0.3 ? 0.4 + 0.4 * Math.abs(Math.sin(t * 14)) : 0}} />
      <Pip
        id="bYou"
        t={t}
        pose={{
          x: mix(250, 450, walk),
          y: 705 - (walking ? Math.abs(Math.sin(t * 10)) * 18 : 0) - jump,
          scale: 0.5,
          lookX: 0.8,
          smile: 0.85,
          smirk: t > A.notYet - 0.05 ? 0.5 : 0,
          lid: t > A.notYet - 0.05 && !friends ? 0.3 : 0,
          happyEyes: friends ? 0.8 : 0,
          browL: 0.7,
          browR: t > A.notYet ? 0.9 : 0.7,
          handR: t > A.hi - 0.1 && t < A.um ? [210 + wave(t) * 30, -175] : friends ? [180, -200] : [212, 110],
          handL: friends ? [-180, -200] : [-212, 110],
          antennaGlow: 1,
        }}
      />
      <Bubble x={470} y={300} s={win(t, A.hi - 0.05, A.um - 0.1)} text="hi!! 👋" tail={-1} size={54} />
      <Bubble x={560} y={300} s={win(t, A.um - 0.05, A.notYet - 0.1)} text="um… do I know you? 🤨" tail={1} size={48} />
      <Bubble x={430} y={300} s={win(t, A.notYet - 0.05, A.congrats + 0.4)} text="not yet 😎" tail={-1} size={58} />
      {friends &&
        Array.from({length: 14}, (_, i) => {
          const p = clamp((t - A.congrats - i * 0.05) / 1.6);
          if (p <= 0) return null;
          const a = (i / 14) * Math.PI * 2;
          return (
            <text key={i} x={620 + Math.cos(a) * 320 * ease.out(p)} y={380 + Math.sin(a) * 200 * ease.out(p) - p * 80} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={46} opacity={1 - p * 0.6}>
              {['💛', '🎉', '✨'][i % 3]}
            </text>
          );
        })}
    </g>
  );
};

/* ---------- shots ---------- */
const ShotHook: React.FC<{t: number}> = ({t}) => {
  const b = A.what - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, -0.15, {damping: 14})} label="📍 THE STREET">
        <StreetHook t={t} />
      </ScenePanel>
      <BigText x={540} y={575} s={win(t, A.behind - 0.05, A.everyone - 0.1)} text="BEHIND YOU 💀" color={C.yellow} size={84} rot={-3} />
      <BigText x={540} y={575} s={win(t, A.everyone - 0.05, b)} text="EVERYONE SAW 👀" color={C.pink} size={84} rot={2} />
    </Stage>
  );
};

const ShotChoice: React.FC<{t: number}> = ({t}) => {
  const a = A.what - 0.1;
  const b = A.aStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const cardA = springAt(t, A.optA - 0.1, {damping: 11, stiffness: 200});
  const cardB = springAt(t, A.optB - 0.1, {damping: 11, stiffness: 200});
  const nums = [
    {at: A.three, n: '3'},
    {at: A.two, n: '2'},
    {at: A.one, n: '1'},
  ];
  const timer = clamp((t - A.pause) / (A.aStart - 0.2 - A.pause));
  const wig = t > A.pause ? Math.sin(t * 9) : 0;
  return (
    <Stage style={st}>
      <BigText x={540} y={520} s={win(t, A.what, A.three - 0.1)} text="WHAT DO YOU DO?" color="#fff" size={96} />
      {t > A.three - 0.1 &&
        nums.map((c, i) => {
          const next = nums[i + 1]?.at ?? A.pause;
          const s = springAt(t, c.at - 0.05, {damping: 9, stiffness: 260}) * (1 - ease.in(prog(t, next - 0.15, next - 0.02)));
          return <BigText key={c.n} x={540} y={520} s={s} text={c.n} color={C.yellow} size={190} rot={0} />;
        })}
      {t > A.pause - 0.05 && (
        <div style={{position: 'absolute', left: 540, top: 520, transform: `translate(-50%, -50%) scale(${springAt(t, A.pause - 0.05, {damping: 10})})`, display: 'flex', alignItems: 'center', gap: 24}}>
          <svg width={130} height={130} viewBox="-65 -65 130 130">
            <circle r={52} fill="rgba(12,8,40,0.7)" stroke="rgba(255,255,255,0.2)" strokeWidth={12} />
            <circle r={52} fill="none" stroke={C.yellow} strokeWidth={12} pathLength={1} strokeDasharray={1} strokeDashoffset={timer} transform="rotate(-90)" strokeLinecap="round" />
          </svg>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 104, color: C.yellow, WebkitTextStroke: '15px #120C33', paintOrder: 'stroke fill'}}>PICK!</div>
        </div>
      )}
      <ChoiceCard x={540} y={790} s={cardA} letter="A" text="TURN IT INTO A STRETCH 🙆" color={C.cyan} rot={-2 + wig * 1.5} />
      <ChoiceCard x={540} y={1050} s={cardB} letter="B" text="WALK OVER & SAY HI 👋" color={C.pink} rot={2 - wig * 1.5} />
    </Stage>
  );
};

const ShotA: React.FC<{t: number}> = ({t}) => {
  const a = A.aStart - 0.1;
  const b = A.bStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label="A: STRETCH IT OUT 🙆" labelColor={C.cyan}>
        <g transform="translate(450 650) scale(1.18) translate(-490 -650)">
          <StreetA t={t} />
        </g>
      </ScenePanel>
      <BigText x={540} y={575} s={win(t, A.workout - 0.05, A.coin - 0.1)} text="FULL WORKOUT 💪" color={C.lime} size={80} rot={-2} />
      <BigText x={540} y={575} s={win(t, A.coin - 0.05, b)} text="+1 COIN 🪙" color={C.yellow} size={84} rot={3} />
    </Stage>
  );
};

const ShotB: React.FC<{t: number}> = ({t}) => {
  const a = A.bStart - 0.1;
  const b = A.so - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label="B: SAY HI ANYWAY 👋" labelColor={C.pink}>
        <g transform="translate(450 650) scale(1.18) translate(-490 -650)">
          <StreetB t={t} />
        </g>
      </ScenePanel>
      <Pill x={540} y={575} s={springAt(t, A.congrats - 0.05, {damping: 9, stiffness: 220})} text="NEW BEST FRIEND UNLOCKED 🤝" bg={C.lime} size={46} />
    </Stage>
  );
};

const CS = ['C: pretend to hail a taxi 🚕', 'C: fake a phone call 📱', 'C: wave even harder 👋👋', 'C: move to another city 🏃'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.so - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const cards = springAt(t, a + 0.05, {damping: 11, stiffness: 200});
  const card = springAt(t, A.comment - 0.1, {damping: 11, stiffness: 200});
  const cyc = Math.floor((t - A.comment) / 0.45);
  const answer = t < A.secret - 0.05 ? (cyc % 2 ? 'B 👋' : 'A 🙆') : CS[Math.max(0, Math.floor((t - A.secret + 0.05) / 0.6)) % CS.length];
  return (
    <Stage style={st}>
      <BigText x={540} y={480} s={springAt(t, a + 0.05, {damping: 10, stiffness: 220})} text="A OR B?" color={C.yellow} size={120} />
      <div style={{position: 'absolute', left: 540, top: 690, transform: `translate(-50%, -50%) scale(${cards})`, opacity: clamp(cards * 2), display: 'flex', gap: 30}}>
        {[
          {l: 'A', c: C.cyan, e: '🙆'},
          {l: 'B', c: C.pink, e: '👋'},
        ].map((o, i) => (
          <div key={o.l} style={{width: 300, height: 220, borderRadius: 44, background: o.c, border: '9px solid #120C33', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `rotate(${i ? 3 : -3}deg) translateY(${Math.sin(t * 5 + i * 2) * 8}px)`}}>
            <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 130, color: '#120C33', lineHeight: 1}}>{o.l}</span>
            <span style={{fontFamily: '"Noto Color Emoji"', fontSize: 80}}>{o.e}</span>
          </div>
        ))}
      </div>
      {card > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 1010, width: 900, transform: `translate(-50%, -50%) scale(${card})`, opacity: clamp(card * 2)}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.ink, background: C.yellow, display: 'inline-block', padding: '8px 22px 9px', borderRadius: 999, marginLeft: 26, marginBottom: -8, position: 'relative', zIndex: 1}}>COMMENT YOUR ANSWER</div>
          <div style={{background: '#fff', borderRadius: 44, padding: '26px 34px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', minHeight: 150}}>
            <div style={{width: 100, height: 100, flex: '0 0 100px', borderRadius: 999, background: 'linear-gradient(135deg, #FF4F8B, #8C7DFF)', color: '#fff', fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Y</div>
            <div style={{fontFamily: `${FONT_DISPLAY}, "Noto Color Emoji"`, fontWeight: 700, fontSize: answer.length > 6 ? 52 : 96, lineHeight: 1.1, color: '#1E1A3A'}}>{answer}</div>
          </div>
        </div>
      )}
    </Stage>
  );
};

const CUES: Cue[] = [
  [A.waveBack - 0.05, 'pop', 0.3],
  [A.big - 0.05, 'ding', 0.25],
  [A.realize - 0.05, 'tick', 0.3],
  [A.behind - 0.1, 'whoosh-down', 0.35],
  [A.behind + 0.1, 'thud', 0.4],
  [A.everyone - 0.05, 'blips', 0.3],
  [A.what - 0.1, 'whoosh', 0.3],
  [A.optA - 0.1, 'pop-high', 0.3],
  [A.optB - 0.1, 'pop-high', 0.3],
  [A.three - 0.05, 'tick', 0.35],
  [A.two - 0.05, 'tick', 0.35],
  [A.one - 0.05, 'tock', 0.35],
  [A.pause, 'tick', 0.3],
  [A.pause + 0.35, 'tock', 0.3],
  [A.pause + 0.7, 'tick', 0.3],
  [A.pause + 1.05, 'tock', 0.3],
  [A.aStart - 0.1, 'whoosh', 0.3],
  [A.stretch - 0.1, 'boing', 0.3],
  [A.workout - 0.2, 'servo', 0.25],
  [A.coin - 0.1, 'whoosh', 0.25],
  [A.coin + 0.55, 'ding', 0.4],
  [A.bStart - 0.1, 'whoosh', 0.3],
  [A.hi - 0.05, 'pop', 0.3],
  [A.um - 0.05, 'boing', 0.25],
  [A.notYet - 0.05, 'pop-high', 0.3],
  [A.congrats - 0.1, 'riser', 0.25],
  [A.congrats, 'ding', 0.35],
  [A.so - 0.1, 'whoosh', 0.3],
  [A.comment - 0.1, 'pop-high', 0.3],
];
const musicMul = (t: number) => 1 - prog(t, A.three - 0.4, A.pause) + prog(t, A.aStart - 0.3, A.aStart + 0.4);

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const WhatWouldYouDo02: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const camT = cam(1 + 0.012 * Math.sin(t * 0.9), 540, 960, 540, 960, {x: Math.sin(t * 0.7) * 6, y: Math.cos(t * 0.6) * 5, r: Math.sin(t * 0.5) * 0.3});
  const dim = 0.4 + (t > A.pause - 0.1 && t < A.aStart ? 0.2 : 0);
  return (
    <AbsoluteFill style={{background: '#1B1733'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: camT}}>
        <PipRoom t={t} dim={dim} neon={0.2} />
        <PipDesk t={t} />
        <Desk t={t} y={1780} />
      </AbsoluteFill>
      <ShotHook t={t} />
      <ShotChoice t={t} />
      <ShotA t={t} />
      <ShotB t={t} />
      <ShotCTA t={t} />
      <TitleChip t={t} episode="WHAT WOULD YOU DO? #2" line1="THE WAVE" line2="WASN'T FOR YOU 💀" />
      {coverAt === undefined && (
        <Captions t={t} words={words} chunks={chunks} y={1238} scale={0.8} hidden={(tt) => (tt > A.behind - 0.1 && tt < A.what) || (tt > A.what - 0.1 && tt < A.aStart - 0.1) || tt > A.so - 0.1} emphasis={['behind', 'everyone', 'stretch', 'workout', 'coin', 'not', 'yet', 'best', 'friend']} />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/wwyd02/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
