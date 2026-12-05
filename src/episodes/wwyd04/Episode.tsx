import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/wwyd04/timing.json';
import {Pip, PipPalette, PipPose} from '../../character/Pip';
import {Grain} from '../../components/Background';
import {Captions, TitleChip} from '../../components/Hud';
import {Pill, Stamp} from '../../components/Props';
import {Bubble, Cake, ChoiceCard, Crumbs, Desk, KitchenBG, MomLook, PipRoom, ScenePanel, Sweat} from '../../components/Room';
import {clamp, ease, FPS, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * WHAT WOULD YOU DO? #4 — you ate the last piece of cake and Mom is asking who did.
 * Pip at his desk narrates; the moment plays out in a kitchen panel (mini Pip is "you", Mom with a
 * bun and an apron). A or B, a 1.4-second ticking pick beat (scripts/insert_pause.py), then both
 * endings: blame your brother (who's at a sleepover) or confess (and get the hidden second cake).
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
  throw new Error(`WWYD04: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const WWYD04_DURATION = Math.ceil((timing.duration + 0.5) * FPS);
const END = WWYD04_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  slice: at('slice'),
  ate: at('ate'),
  mom: at('mom'),
  who: at('who'),
  what: at('a') - 0.2,
  optA: at('a'),
  optB: at('b'),
  pick: at('pick'),
  three: at('three'),
  two: at('two'),
  one: at('one', 3),
  pause: word('one', 3).end + 0.25,
  aStart: at('option'),
  blame: at('blame', 2),
  sleepover: at('sleepover'),
  grounded: at('grounded'),
  phone: at('phone'),
  bStart: at('option', 2),
  confess: at('confess', 2),
  stares: at('stares'),
  pulls: at('pulls'),
  honesty: at('honesty'),
  so: at('so', 2),
  comment: at('comment'),
  secret: at('secret'),
};

const MOM: Partial<PipPalette> = {bodyHi: '#FFC2DD', body: '#FF7FB5', bodyLo: '#D14C88', limb: '#F26FA8', foot: '#B83C74', brow: '#5A2E86', belly: '#FFE0EE', lid: '#FF94C2'};
const GREEN: Partial<PipPalette> = {bodyHi: '#C9F7A0', body: '#7BD658', bodyLo: '#3F9A2F', limb: '#6CC84B', foot: '#3A8A2A', brow: '#24561A', belly: '#E8FFD6', lid: '#8BE06A'};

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
const ZOOM = 'translate(380 640) scale(1.3) translate(-380 -640)';

/* ---------- Pip at his desk (always on screen) ---------- */
const PipDesk: React.FC<{t: number}> = ({t}) => {
  const yum = t > A.ate && t < A.mom ? 1 : 0;
  const shock = ease.out(prog(t, A.mom - 0.1, A.mom + 0.15)) * (1 - ease.inOut(prog(t, A.what - 0.3, A.what + 0.1)));
  const deciding = t > A.pick && t < A.aStart;
  const laughA = t > A.sleepover && t < A.grounded - 0.1 ? 1 : 0;
  const sadA = t > A.grounded - 0.1 && t < A.bStart;
  const happyB = t > A.pulls && t < A.so - 0.1;
  const cta = t > A.so - 0.1;
  const look = deciding ? (Math.floor((t - A.pick) * 1.6) % 2 ? 0.7 : -0.7) : 0;
  const worried = shock > 0.3 || sadA;
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1860,
    scale: 1.0,
    lookX: look,
    lookY: t < A.what ? -0.45 : -0.1,
    lid: 0,
    happyEyes: yum * 0.9 + laughA * 0.9 + (happyB ? 0.8 : 0),
    browL: worried ? 0.95 : 0.6,
    browR: worried ? 0.95 : 0.6,
    browAngry: worried ? -0.7 : 0,
    smile: worried ? -0.5 : laughA || happyB ? 0.9 : cta ? 0.6 : 0.5,
    smirk: cta ? 0.45 : yum ? 0.4 : 0,
    mouthOpen: shock * 0.5 + laughA * 0.35,
    talk: talkAt(t) * 0.9,
    handL: cta ? [-230, -90] : [-212, 100],
    handR: cta ? [230, -90] : yum ? [70, 60] : [212, 100],
    tilt: laughA ? Math.sin(t * 18) * 4 : 0,
    antennaGlow: 0.6 + shock * 0.4,
    blush: 0.35 + shock * 0.4,
  };
  return (
    <Svg>
      <Pip id="pip" t={t} pose={pose} holding={<Sweat t={t} amount={Math.max(shock, sadA ? 1 : 0)} />} />
    </Svg>
  );
};

/* ---------- the kitchen ---------- */
type KState = {
  fridge: number;
  plate: number; // -1 hidden, else cake left
  momIn: number; // 0 off-stage right, 1 in place
  mom: Partial<PipPose>;
  you: Partial<PipPose>;
  crumbs: number;
  momCake?: number; // the hidden second cake, raised 0..1
  sweat?: number;
};
const Kitchen: React.FC<{t: number; s: KState}> = ({t, s}) => (
  <g transform={ZOOM}>
    <KitchenBG t={t} fridgeOpen={s.fridge} slice={s.plate < 0} />
    {s.plate >= 0 && <Cake x={520} y={460} s={0.8} left={s.plate} />}
    <Pip id="kYou" t={t} pose={{x: 360, y: 705, scale: 0.5, antennaGlow: 0.8, ...s.you}} holding={<><Crumbs amount={s.crumbs} /><Sweat t={t} amount={s.sweat ?? 0} /></>} />
    <Pip
      id="mom"
      t={t + 1.1}
      antenna={false}
      palette={MOM}
      pose={{x: mix(1080, 670, s.momIn), y: 705, scale: 0.56, lookX: -0.8, ...s.mom}}
      holding={
        <>
          <MomLook />
          {(s.momCake ?? 0) > 0.01 && <Cake x={0} y={mix(150, -10, s.momCake ?? 0)} s={1.5} left={1} />}
        </>
      }
    />
  </g>
);

const hips: Partial<PipPose> = {handL: [-175, 30], handR: [175, 30]};

/* ---------- shots ---------- */
const ShotHook: React.FC<{t: number}> = ({t}) => {
  const b = A.what - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  const open = ease.inOut(prog(t, A.slice - 0.45, A.slice + 0.1)) * (1 - ease.inOut(prog(t, A.ate - 0.25, A.ate + 0.1)));
  const eaten = t > A.ate - 0.1;
  const momIn = ease.out(prog(t, A.mom - 0.2, A.mom + 0.45));
  const caught = t > A.who - 0.1;
  const s: KState = {
    fridge: open,
    plate: eaten ? 0 : -1,
    momIn,
    mom: {browL: 0.95, browR: 0.95, browAngry: 0.8, smile: -0.4, mouthOpen: caught ? 0.25 : 0, footTap: caught ? Math.abs(Math.sin(t * 9)) : 0, ...hips},
    you: {
      lookX: eaten ? (momIn > 0.5 ? 0.8 : 0.2) : -0.9,
      lookY: 0,
      happyEyes: eaten && momIn < 0.3 ? 0.9 : 0,
      smile: momIn > 0.5 ? -0.3 : 0.8,
      smirk: eaten && momIn < 0.3 ? 0.4 : 0,
      mouthOpen: momIn > 0.5 ? 0.35 : 0,
      browL: momIn > 0.5 ? 1 : 0.6,
      browR: momIn > 0.5 ? 1 : 0.6,
      browAngry: momIn > 0.5 ? -0.7 : 0,
      blush: momIn > 0.5 ? 1 : 0.4,
      handR: eaten && momIn < 0.3 ? [90, 60] : [212, 110],
    },
    crumbs: eaten ? 1 : 0,
    sweat: caught ? 1 : 0,
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, -0.15, {damping: 14})} label="📍 THE KITCHEN">
        <Kitchen t={t} s={s} />
        <Bubble x={560} y={250} s={win(t, A.who - 0.1, b)} text="WHO ATE THE LAST PIECE?! 😠" tail={1} size={44} />
        {open > 0.5 && (
          <text x={190} y={120} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={64}>
            ✨
          </text>
        )}
      </ScenePanel>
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
      <BigText x={540} y={520} s={win(t, a + 0.05, A.three - 0.1)} text="WHAT DO YOU DO?" color="#fff" size={96} />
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
      <ChoiceCard x={540} y={790} s={cardA} letter="A" text="BLAME YOUR LITTLE BROTHER 👉" color={C.cyan} rot={-2 + wig * 1.5} />
      <ChoiceCard x={540} y={1050} s={cardB} letter="B" text="CONFESS… WITH CAKE ON YOUR FACE 🍰" color={C.pink} rot={2 - wig * 1.5} />
    </Stage>
  );
};

/* a photo of the brother, at a sleepover since yesterday */
const SleepoverPhoto: React.FC<{t: number; s: number}> = ({t, s}) =>
  s > 0.001 ? (
    <g transform={`translate(600 250) rotate(5) scale(${s})`} opacity={clamp(s * 2)}>
      <rect x={-170} y={-150} width={340} height={330} rx={14} fill="#fff" stroke="#120C33" strokeWidth={6} />
      <rect x={-150} y={-130} width={300} height={230} fill="#1E2A5A" />
      {[[-120, -100], [-40, -115], [60, -95], [120, -120], [0, -80]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3} fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />
      ))}
      <path d="M -130 100 L -50 -20 L 30 100 Z" fill="#F2A65A" stroke="#120C33" strokeWidth={5} />
      <Pip id="bro" t={t + 2} antenna={false} palette={GREEN} pose={{x: 80, y: 100, scale: 0.28, smile: 0.9, happyEyes: 0.8, handR: [180, -180], handL: [-212, 110]}} />
      <text x={0} y={150} textAnchor="middle" fontFamily={`${FONT_HEAD}, "Noto Color Emoji"`} fontWeight={800} fontSize={30} fill="#120C33">
        🏕️ sleepover · day 2
      </text>
    </g>
  ) : null;

const ShotA: React.FC<{t: number}> = ({t}) => {
  const a = A.aStart - 0.1;
  const b = A.bStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const photo = springAt(t, A.sleepover - 0.1, {damping: 11, stiffness: 180});
  const jail = springAt(t, A.phone - 0.1, {damping: 10, stiffness: 220});
  const doomed = t > A.grounded - 0.1;
  const s: KState = {
    fridge: 0,
    plate: 0,
    momIn: 1,
    mom: {
      browL: 0.95,
      browR: 0.95,
      browAngry: photo > 0.5 ? 0.2 : 0.8,
      smile: photo > 0.5 ? 0.2 : -0.4,
      smirk: photo > 0.5 ? 0.5 : 0,
      lid: photo > 0.5 ? 0.35 : 0,
      ...(photo > 0.5 ? {handL: [-205, -60] as [number, number], handR: [175, 30] as [number, number]} : hips),
    },
    you: {
      lookX: t > A.blame && t < A.sleepover ? -0.9 : 0.8,
      smile: doomed ? -0.8 : t < A.sleepover ? 0.5 : -0.3,
      smirk: t < A.sleepover ? 0.4 : 0,
      mouthOpen: doomed ? 0.45 : 0,
      browL: doomed ? 1 : 0.7,
      browR: doomed ? 1 : 0.7,
      browAngry: doomed ? -0.8 : 0,
      blush: 0.6,
      handL: t > A.blame - 0.1 && t < A.sleepover ? [-240, -40] : [-212, 110],
    },
    crumbs: 1,
    sweat: t > A.sleepover ? 1 : 0,
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label="A: BLAME YOUR BROTHER 👉" labelColor={C.cyan}>
        <Kitchen t={t} s={s} />
        <Bubble x={360} y={300} s={win(t, A.blame - 0.05, A.sleepover - 0.1)} text="it was my brother! 👉" tail={-1} size={48} />
        <SleepoverPhoto t={t} s={photo * (1 - ease.in(prog(t, A.phone - 0.2, A.phone)))} />
        {jail > 0.001 && (
          <g transform={`translate(640 250) scale(${jail})`} opacity={clamp(jail * 2)}>
            <rect x={-150} y={-120} width={300} height={220} rx={18} fill="#2B2747" stroke="#120C33" strokeWidth={6} />
            <text x={0} y={30} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={110}>
              📱
            </text>
            {[-110, -55, 0, 55, 110].map((x) => (
              <rect key={x} x={x - 7} y={-120} width={14} height={220} fill="#9AA3C7" stroke="#120C33" strokeWidth={3} />
            ))}
            <rect x={-170} y={110} width={340} height={56} rx={28} fill={C.red} stroke="#120C33" strokeWidth={5} />
            <text x={0} y={150} textAnchor="middle" fontFamily={`${FONT_HEAD}, "Noto Color Emoji"`} fontWeight={800} fontSize={32} fill="#fff">
              PHONE JAIL 🔒
            </text>
          </g>
        )}
      </ScenePanel>
      <Stamp x={540} y={1060} t={t} at={A.grounded - 0.05} text="GROUNDED" color={C.red} size={120} tint="rgba(18,12,51,0.88)" />
    </Stage>
  );
};

const ShotB: React.FC<{t: number}> = ({t}) => {
  const a = A.bStart - 0.1;
  const b = A.so - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const cake = ease.out(prog(t, A.pulls - 0.1, A.pulls + 0.6));
  const party = t > A.honesty - 0.1;
  const staring = t > A.stares - 0.1 && cake < 0.3;
  const s: KState = {
    fridge: 0,
    plate: 0,
    momIn: 1,
    momCake: cake,
    mom: {
      browL: staring ? 0.9 : 0.7,
      browR: staring ? 0.9 : 0.7,
      browAngry: staring ? 0.5 : 0,
      lid: staring ? 0.45 : 0,
      smile: cake > 0.5 ? 0.9 : staring ? -0.1 : 0.1,
      happyEyes: party ? 0.6 : 0,
      ...(cake > 0.05 ? {handL: [-120, 20] as [number, number], handR: [120, 20] as [number, number]} : hips),
    },
    you: {
      lookX: 0.8,
      smile: cake > 0.5 ? 0.95 : staring ? -0.4 : -0.2,
      mouthOpen: cake > 0.5 && !party ? 0.5 : 0,
      happyEyes: party ? 0.9 : 0,
      browL: cake > 0.5 ? 0.9 : 0.95,
      browR: cake > 0.5 ? 0.9 : 0.95,
      browAngry: cake > 0.5 ? 0 : -0.6,
      blush: 0.8,
      hop: party ? Math.max(0, Math.sin((t - A.honesty) * 9)) * 40 : 0,
      handL: party ? [-180, -200] : [-212, 110],
      handR: party ? [180, -200] : [212, 110],
    },
    crumbs: 1,
    sweat: staring ? 1 : 0,
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label="B: CONFESS 🍰" labelColor={C.pink}>
        <Kitchen t={t} s={s} />
        <Bubble x={320} y={300} s={win(t, A.confess - 0.05, A.stares - 0.1)} text="it was me… 😔🍰" tail={-1} size={52} />
        <Bubble x={640} y={250} s={win(t, A.stares - 0.05, A.pulls - 0.05)} text="…" tail={1} size={60} />
        {party &&
          Array.from({length: 14}, (_, i) => {
            const p = clamp((t - A.honesty - i * 0.05) / 1.6);
            if (p <= 0) return null;
            const ang = (i / 14) * Math.PI * 2;
            return (
              <text key={i} x={560 + Math.cos(ang) * 320 * ease.out(p)} y={360 + Math.sin(ang) * 200 * ease.out(p) - p * 80} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={46} opacity={1 - p * 0.6}>
                {['🍰', '🎉', '✨'][i % 3]}
              </text>
            );
          })}
      </ScenePanel>
      <Pill x={540} y={575} s={springAt(t, A.honesty - 0.05, {damping: 9, stiffness: 220})} text="HONESTY PAYS 🍰" bg={C.lime} size={56} />
    </Stage>
  );
};

const CS = ['C: blame the dog 🐶', 'C: "what cake?" 😇', 'C: bake a new one at 3am 🧁', 'C: leave the country ✈️'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.so - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const cards = springAt(t, a + 0.05, {damping: 11, stiffness: 200});
  const card = springAt(t, A.comment - 0.1, {damping: 11, stiffness: 200});
  const cyc = Math.floor((t - A.comment) / 0.45);
  const answer = t < A.secret - 0.05 ? (cyc % 2 ? 'B 🍰' : 'A 👉') : CS[Math.max(0, Math.floor((t - A.secret + 0.05) / 0.6)) % CS.length];
  return (
    <Stage style={st}>
      <BigText x={540} y={480} s={springAt(t, a + 0.05, {damping: 10, stiffness: 220})} text="A OR B?" color={C.yellow} size={120} />
      <div style={{position: 'absolute', left: 540, top: 690, transform: `translate(-50%, -50%) scale(${cards})`, opacity: clamp(cards * 2), display: 'flex', gap: 30}}>
        {[
          {l: 'A', c: C.cyan, e: '👉'},
          {l: 'B', c: C.pink, e: '🍰'},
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
  [A.slice - 0.45, 'servo', 0.25],
  [A.slice, 'ding', 0.3],
  [A.ate - 0.2, 'pop', 0.35],
  [A.mom - 0.2, 'whoosh', 0.3],
  [A.mom + 0.3, 'thud', 0.4],
  [A.who - 0.1, 'boing', 0.3],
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
  [A.blame - 0.05, 'pop', 0.3],
  [A.sleepover - 0.1, 'ding', 0.3],
  [A.grounded - 0.05, 'thud', 0.5],
  [A.phone - 0.1, 'glitch', 0.3],
  [A.bStart - 0.1, 'whoosh', 0.3],
  [A.confess - 0.05, 'pop', 0.3],
  [A.stares - 0.05, 'tick', 0.3],
  [A.pulls - 0.1, 'riser', 0.25],
  [A.pulls + 0.4, 'ding', 0.35],
  [A.honesty - 0.05, 'pop-high', 0.35],
  [A.so - 0.1, 'whoosh', 0.3],
  [A.comment - 0.1, 'pop-high', 0.3],
];
const musicMul = (t: number) => 1 - prog(t, A.three - 0.4, A.pause) + prog(t, A.aStart - 0.3, A.aStart + 0.4);

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const WhatWouldYouDo04: React.FC<{coverAt?: number}> = ({coverAt}) => {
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
      <TitleChip t={t} episode="WHAT WOULD YOU DO? #4" line1="YOU ATE THE" line2="LAST PIECE 🍰💀" />
      {coverAt === undefined && (
        <Captions t={t} words={words} chunks={chunks} y={1238} scale={0.8} hidden={(tt) => (tt > A.what - 0.1 && tt < A.aStart - 0.1) || tt > A.so - 0.1} emphasis={['ate', 'mom', 'piece', 'brother', 'sleepover', 'yesterday', 'grounded', 'phone', 'second', 'honesty']} />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/wwyd04/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
