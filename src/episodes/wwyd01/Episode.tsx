import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/wwyd01/timing.json';
import {Pip, PipPose} from '../../character/Pip';
import {Grain} from '../../components/Background';
import {Captions, TitleChip} from '../../components/Hud';
import {Stamp} from '../../components/Props';
import {ChatPhone, ChoiceCard, Desk, HandPhone, Msg, PipRoom, Sweat} from '../../components/Room';
import {clamp, ease, FPS, kf, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * WHAT WOULD YOU DO? #1 — the wrong-chat roast.
 * Pip, at the desk in his studio, walks the viewer through a situation, asks A or B, gives them a
 * 1.4-second ticking beat to pick (scripts/insert_pause.py), then plays out both endings.
 * The chat app on screen is a generic messenger, not any real app.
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
  throw new Error(`WWYD01: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const WWYD01_DURATION = Math.ceil((timing.duration + 0.5) * FPS);
const END = WWYD01_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  message: at('message'),
  roasting: at('roasting'),
  to: at('to'),
  delivered: at('delivered'),
  what: at('what'),
  optA: at('a', 2),
  optB: at('b'),
  pick: at('pick'),
  three: at('three'),
  two: at('two'),
  one: at('one', 2),
  pause: word('one', 2).end + 0.25,
  aStart: at('option'),
  del: at('delete', 2),
  deleted: at('deleted'),
  congrats: at('congrats'),
  rest: at('rest'),
  bStart: at('option', 2),
  hacked: at('hacked', 2),
  reply: at('reply'),
  hacker: at('hacker'),
  haircut: at('haircut'),
  busted: at('busted'),
  so: at('so'),
  comment: at('comment'),
  secret: at('secret'),
};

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

/* the chat */
const ROAST = "lmao did u see sam's new haircut?? looks like a broom that lost a fight 💀💀";
const BASE: Msg[] = [
  {from: 'them', text: 'bro im outside 🏃', at: -10},
  {from: 'me', text: 'coming!!', at: -9},
];

/* ---------- Pip at his desk (always on screen) ---------- */
const PipDesk: React.FC<{t: number}> = ({t}) => {
  const panic = ease.out(prog(t, A.to - 0.15, A.to + 0.1)) * (1 - ease.inOut(prog(t, A.what - 0.3, A.what + 0.2)));
  const hold = t < A.what - 0.2 || (t > A.aStart && t < A.so - 0.2);
  const deciding = t > A.pick && t < A.aStart;
  const laughA = t > A.del + 0.2 && t < A.congrats ? 1 : 0;
  const smugA = t > A.congrats && t < A.bStart;
  const nervousB = t > A.hacked && t < A.busted;
  const facepalm = t > A.busted - 0.1 && t < A.so - 0.1;
  const cta = t > A.so - 0.1;
  const look = deciding ? (Math.floor((t - A.pick) * 1.6) % 2 ? 0.7 : -0.7) : 0;
  const sweat = Math.max(panic, nervousB ? 1 : 0, t > A.delivered && t < A.what ? 0.8 : 0);
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1860,
    scale: 1.0,
    lookX: look,
    lookY: hold ? 0.55 : -0.1,
    lid: facepalm ? 0.9 : smugA ? 0.3 : 0,
    happyEyes: laughA * 0.9,
    browL: panic > 0.3 || nervousB ? 0.95 : smugA ? 0.4 : 0.6,
    browR: panic > 0.3 || nervousB ? 0.95 : smugA ? 0.85 : 0.6,
    browAngry: panic > 0.3 || nervousB ? -0.7 : 0,
    smile: panic > 0.3 ? -0.6 : nervousB ? -0.2 : laughA ? 0.9 : smugA || cta ? 0.6 : 0.3,
    smirk: smugA || cta ? 0.45 : 0,
    mouthOpen: panic * 0.55 + laughA * 0.35,
    talk: talkAt(t) * 0.9,
    handL: facepalm ? [-60, -40] : hold ? [70, 150] : cta ? [-230, -90] : [-212, 100],
    handR: facepalm ? [40, -50] : hold ? [165, 140] : cta ? [230, -90] : [212, 100],
    tilt: laughA ? Math.sin(t * 18) * 4 : 0,
    squash: 1 + panic * 0.05,
    antennaGlow: 0.6 + panic * 0.4,
    blush: 0.35 + panic * 0.4 + (facepalm ? 0.4 : 0),
  };
  return (
    <Svg>
      <Pip
        id="pip"
        t={t}
        pose={pose}
        holding={
          <>
            {hold && <HandPhone x={120} y={95} rot={-14} glow={0.7} />}
            <Sweat t={t} amount={sweat} />
          </>
        }
      />
    </Svg>
  );
};

/* ---------- A — the hook: the roast lands in the wrong chat ---------- */
const ShotHook: React.FC<{t: number}> = ({t}) => {
  const b = A.what - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  const phone = springAt(t, A.message - 0.25, {damping: 13, stiffness: 190});
  const wrong = t > A.to - 0.05;
  const statusHl = t > A.delivered - 0.05 ? 0.6 + 0.4 * Math.abs(Math.sin((t - A.delivered) * 5)) : 0;
  return (
    <Stage style={st}>
      <ChatPhone x={540} y={820} s={phone} t={t} name="Sam 💛" avatar="😎" width={760} height={760} msgs={[...BASE, {from: 'me', text: ROAST, at: A.roasting}]} status="Delivered ✓" statusHl={statusHl} rot={wrong ? Math.sin((t - A.to) * 40) * 1.2 * (1 - prog(t, A.to, A.to + 0.5)) : 0} />
      {wrong && (
        <div style={{position: 'absolute', left: 540, top: 497, transform: 'translate(-50%, -50%)', width: 690, height: 120, borderRadius: 30, border: `8px solid ${C.red}`, boxShadow: `0 0 40px ${C.red}`, opacity: 0.55 + 0.45 * Math.abs(Math.sin((t - A.to) * 6))}} />
      )}
      <Stamp x={760} y={480} t={t} at={A.to} text="WRONG CHAT" color={C.red} size={64} tint="rgba(18,12,51,0.85)" />
    </Stage>
  );
};

/* ---------- B — what do you do? A or B, 3-2-1, pick! ---------- */
const ShotChoice: React.FC<{t: number}> = ({t}) => {
  const a = A.what - 0.1;
  const b = A.aStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const cardA = springAt(t, A.optA - 0.1, {damping: 11, stiffness: 200});
  const cardB = springAt(t, A.optB - 0.1, {damping: 11, stiffness: 200});
  const counting = t > A.three - 0.1;
  const nums = [
    {at: A.three, n: '3'},
    {at: A.two, n: '2'},
    {at: A.one, n: '1'},
  ];
  const timer = clamp((t - A.pause) / (A.aStart - 0.2 - A.pause));
  const wig = t > A.pick ? Math.sin(t * 9) : 0;
  return (
    <Stage style={st}>
      <BigText x={540} y={520} s={win(t, A.what, A.three - 0.1)} text="WHAT DO YOU DO?" color="#fff" size={96} />
      {counting &&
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
      <ChoiceCard x={540} y={790} s={cardA} letter="A" text="DELETE FOR EVERYONE 🗑️" color={C.cyan} rot={-2 + (t > A.pause ? wig * 1.5 : 0)} />
      <ChoiceCard x={540} y={1050} s={cardB} letter="B" text="SAY YOU GOT HACKED 🕵️" color={C.pink} rot={2 - (t > A.pause ? wig * 1.5 : 0)} />
    </Stage>
  );
};

/* ---------- C — Option A: delete for everyone ---------- */
const SPAM_A = ['what did u delete 👀', '??', 'bro', 'TELL ME', 'i will find out 🔍'];
const ShotA: React.FC<{t: number}> = ({t}) => {
  const a = A.aStart - 0.1;
  const b = A.bStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const head = springAt(t, a, {damping: 11, stiffness: 200});
  const phone = springAt(t, a + 0.15, {damping: 13});
  const spam0 = A.congrats + 0.15;
  const spamGap = Math.max(0.3, (A.rest - 0.25 - spam0) / SPAM_A.length);
  const msgs: Msg[] = [...BASE, {from: 'me', text: ROAST, at: -1, deletedAt: A.del + 0.15}, ...SPAM_A.map((m, i) => ({from: 'them' as const, text: m, at: spam0 + i * spamGap}))];
  const later = springAt(t, A.rest - 0.25, {damping: 12, stiffness: 180});
  return (
    <Stage style={st}>
      <ChoiceCard x={540} y={460} s={head * 0.62} letter="A" text="DELETE FOR EVERYONE 🗑️" color={C.cyan} rot={-2} />
      <ChatPhone x={540} y={870} s={phone} t={t} name="Sam 💛" avatar="😎" width={760} height={700} msgs={msgs} typingFrom={A.congrats - 0.4} typingTo={spam0} />
      {t > A.del + 0.1 && t < A.del + 0.5 && <div style={{position: 'absolute', left: 540, top: 870, width: 760, height: 700, transform: 'translate(-50%, -50%)', borderRadius: 70, background: '#fff', opacity: 0.6 * (1 - (t - A.del - 0.1) / 0.4)}} />}
      {later > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 880, width: 900, transform: `translate(-50%, -50%) scale(${later}) rotate(-2deg)`, opacity: clamp(later * 2), borderRadius: 40, background: '#E9D3A8', border: '9px solid #120C33', padding: '30px 36px 36px', boxShadow: '0 30px 90px rgba(0,0,0,0.55)', filter: 'sepia(0.35)'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: '#5A3A1E', textAlign: 'center', lineHeight: 1}}>50 YEARS LATER…</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 26}}>
            <div style={{width: 120, height: 120, flex: '0 0 120px', borderRadius: 99, background: '#fff', display: 'grid', placeItems: 'center', fontFamily: '"Noto Color Emoji"', fontSize: 76}}>👴</div>
            <div style={{background: '#fff', borderRadius: 34, borderBottomLeftRadius: 10, padding: '20px 28px', fontFamily: `${FONT_HEAD}, "Noto Color Emoji"`, fontWeight: 600, fontSize: 42, color: '#1E1A3A', lineHeight: 1.2}}>still thinking about that deleted message 🤔</div>
          </div>
        </div>
      )}
    </Stage>
  );
};

/* ---------- D — Option B: "I got hacked" ---------- */
const ShotB: React.FC<{t: number}> = ({t}) => {
  const a = A.bStart - 0.1;
  const b = A.so - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const head = springAt(t, a, {damping: 11, stiffness: 200});
  const phone = springAt(t, a + 0.15, {damping: 13});
  const msgs: Msg[] = [
    ...BASE,
    {from: 'me', text: ROAST, at: -1},
    {from: 'me', text: 'BRO MY ACCOUNT GOT HACKED 😱🚨', at: A.hacked},
    {from: 'them', text: 'a hacker… who knows about my new haircut? 🤨', at: A.hacker - 0.1},
  ];
  return (
    <Stage style={st}>
      <ChoiceCard x={540} y={460} s={head * 0.62} letter="B" text="SAY YOU GOT HACKED 🕵️" color={C.pink} rot={2} />
      <ChatPhone x={540} y={870} s={phone} t={t} name="Sam 💛" avatar="😎" width={760} height={700} msgs={msgs} typingFrom={A.hacked + 0.4} typingTo={A.hacker - 0.1} />
      <Stamp x={540} y={900} t={t} at={A.busted - 0.05} text="BUSTED" color={C.red} size={150} tint="rgba(18,12,51,0.88)" />
    </Stage>
  );
};

/* ---------- E — A or B? comment (or your secret option C) ---------- */
const CS = ['C: throw my phone in the ocean 🌊', 'C: move to another country ✈️', 'C: say it to his face 😤', 'C: new name, new life 🥸'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.so - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const cards = springAt(t, a + 0.05, {damping: 11, stiffness: 200});
  const card = springAt(t, A.comment - 0.1, {damping: 11, stiffness: 200});
  const cyc = Math.floor((t - A.comment) / 0.45);
  const answer = t < A.secret - 0.05 ? (cyc % 2 ? 'B 🕵️' : 'A 🗑️') : CS[Math.max(0, Math.floor((t - A.secret + 0.05) / 0.6)) % CS.length];
  return (
    <Stage style={st}>
      <BigText x={540} y={480} s={springAt(t, a + 0.05, {damping: 10, stiffness: 220})} text="A OR B?" color={C.yellow} size={120} />
      <div style={{position: 'absolute', left: 540, top: 690, transform: `translate(-50%, -50%) scale(${cards})`, opacity: clamp(cards * 2), display: 'flex', gap: 30}}>
        {[
          {l: 'A', c: C.cyan, e: '🗑️'},
          {l: 'B', c: C.pink, e: '🕵️'},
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
            <div style={{fontFamily: `${FONT_DISPLAY}, "Noto Color Emoji"`, fontWeight: 700, fontSize: answer.length > 6 ? 50 : 96, lineHeight: 1.1, color: '#1E1A3A'}}>{answer}</div>
          </div>
        </div>
      )}
    </Stage>
  );
};

const CUES: Cue[] = [
  [A.roasting - 0.05, 'pop', 0.35],
  [A.to - 0.05, 'thud', 0.45],
  [A.delivered - 0.05, 'ding', 0.3],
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
  [A.del + 0.1, 'zap', 0.3],
  [A.congrats + 0.15, 'blips', 0.3],
  [A.rest - 0.3, 'riser', 0.25],
  [A.rest - 0.25, 'boing', 0.3],
  [A.bStart - 0.1, 'whoosh', 0.3],
  [A.hacked, 'glitch', 0.3],
  [A.hacker - 0.1, 'pop', 0.3],
  [A.busted - 0.05, 'thud', 0.5],
  [A.so - 0.1, 'whoosh', 0.3],
  [A.comment - 0.1, 'pop-high', 0.3],
];
/* the decision beat is just the ticking clock */
const musicMul = (t: number) => 1 - prog(t, A.three - 0.4, A.pause) + prog(t, A.aStart - 0.3, A.aStart + 0.4);

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const WhatWouldYouDo01: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  // vlog camera: punch in on Pip for the first beat, then a gentle handheld drift
  const punch = 1 - ease.inOut(prog(t, 0.35, 1.0));
  const z = mix(1, 1.45, punch) * (1 + 0.012 * Math.sin(t * 0.9));
  const camT = cam(z, 540, mix(960, 1560, punch), 540, mix(960, 1250, punch), {x: Math.sin(t * 0.7) * 6, y: Math.cos(t * 0.6) * 5, r: Math.sin(t * 0.5) * 0.3});
  // dim the room a little while a card or the phone is up, so the overlay text reads cleanly
  const overlay = clamp((t - A.message + 0.2) / 0.4);
  const pauseDim = mix(0, 0.4, overlay) + (t > A.pause - 0.1 && t < A.aStart ? 0.2 : 0);
  return (
    <AbsoluteFill style={{background: '#1B1733'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: camT}}>
        <PipRoom t={t} dim={pauseDim} neon={1 - 0.8 * overlay} />
        <PipDesk t={t} />
        <Desk t={t} y={1780} />
      </AbsoluteFill>
      <ShotHook t={t} />
      <ShotChoice t={t} />
      <ShotA t={t} />
      <ShotB t={t} />
      <ShotCTA t={t} />
      <TitleChip t={t} episode="WHAT WOULD YOU DO? #1" line1="WRONG CHAT" line2="EMERGENCY 💀" />
      {coverAt === undefined && (
        <Captions t={t} words={words} chunks={chunks} y={1238} scale={0.8} hidden={(tt) => tt < A.message || (tt > A.what - 0.1 && tt < A.aStart - 0.1) || tt > A.so - 0.1} emphasis={['roasting', 'to', 'delivered', 'deleted', 'rest', 'life', 'hacked', 'haircut', 'busted']} />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/wwyd01/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
