import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/wwyd03/timing.json';
import {Pip, PipPalette, PipPose} from '../../character/Pip';
import {Grain} from '../../components/Background';
import {Captions, TitleChip} from '../../components/Hud';
import {Stamp} from '../../components/Props';
import {Bubble, ChoiceCard, ClassroomBG, Desk, Glasses, PipRoom, ScenePanel, SchoolDesk, Sweat} from '../../components/Room';
import {clamp, ease, FPS, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * WHAT WOULD YOU DO? #3 — the teacher calls your name and you weren't listening.
 * Pip at his desk narrates; the moment plays out in a classroom panel (mini Pip is "you", a teacher
 * with glasses and a pointer, two classmates). A or B, a 1.4-second ticking pick beat
 * (scripts/insert_pause.py), then both endings.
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
  throw new Error(`WWYD03: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const WWYD03_DURATION = Math.ceil((timing.duration + 0.5) * FPS);
const END = WWYD03_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  name: at('name'),
  everyone: at('everyone'),
  idea: at('idea'),
  what: at('a') - 0.6,
  optA: at('a'),
  optB: at('b'),
  pick: at('pick'),
  three: at('three'),
  two: at('two'),
  one: at('one', 2),
  pause: word('one', 2).end + 0.25,
  aStart: at('option'),
  agree: at('agree', 2),
  smiles: at('smiles'),
  great: at('great'),
  today: at('today'),
  everyone2: at('everyone', 2),
  bStart: at('option', 2),
  repeat: at('repeat', 2),
  teacherB: at('teacher', 3),
  question: at('question', 4),
  busted: at('busted'),
  so: at('so'),
  comment: at('comment'),
  secret: at('secret'),
};

/* the class (Pip's world) */
const BLUE: Partial<PipPalette> = {bodyHi: '#B9D4FF', body: '#5B8CFF', bodyLo: '#2F55C9', limb: '#4D7BF0', foot: '#2747A8', brow: '#1B2F6E', belly: '#DCE8FF', lid: '#6E99FF'};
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

/* ---------- Pip at his desk (always on screen) ---------- */
const PipDesk: React.FC<{t: number}> = ({t}) => {
  const dreamy = t < A.name - 0.1;
  const shock = ease.out(prog(t, A.name - 0.1, A.name + 0.15)) * (1 - ease.inOut(prog(t, A.what - 0.3, A.what + 0.1)));
  const deciding = t > A.pick && t < A.aStart;
  const laughA = t > A.agree + 0.2 && t < A.today - 0.1 ? 1 : 0;
  const scaredA = t > A.today - 0.1 && t < A.bStart;
  const cringeB = t > A.busted - 0.1 && t < A.so - 0.1;
  const cta = t > A.so - 0.1;
  const look = deciding ? (Math.floor((t - A.pick) * 1.6) % 2 ? 0.7 : -0.7) : 0;
  const worried = shock > 0.3 || scaredA;
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1860,
    scale: 1.0,
    lookX: look,
    lookY: dreamy ? -0.7 : t < A.what ? -0.45 : -0.1,
    lid: dreamy ? 0.45 : cringeB ? 0.9 : 0,
    happyEyes: laughA * 0.9,
    browL: worried ? 0.95 : dreamy ? 0.3 : 0.6,
    browR: worried ? 0.95 : dreamy ? 0.3 : 0.6,
    browAngry: worried ? -0.7 : 0,
    smile: worried ? -0.5 : laughA ? 0.9 : dreamy ? 0.6 : cta ? 0.6 : 0.4,
    smirk: cta ? 0.45 : dreamy ? 0.2 : 0,
    mouthOpen: shock * 0.5 + laughA * 0.35,
    talk: talkAt(t) * 0.9,
    handL: cringeB ? [-60, -40] : dreamy ? [-60, 60] : cta ? [-230, -90] : [-212, 100],
    handR: cringeB ? [40, -50] : dreamy ? [60, 60] : cta ? [230, -90] : [212, 100],
    tilt: dreamy ? Math.sin(t * 1.5) * 6 : laughA ? Math.sin(t * 18) * 4 : 0,
    antennaGlow: 0.6 + shock * 0.4,
    blush: 0.35 + shock * 0.4 + (cringeB ? 0.4 : 0),
  };
  return (
    <Svg>
      <Pip id="pip" t={t} pose={pose} holding={<Sweat t={t} amount={Math.max(shock, scaredA ? 1 : 0)} />} />
    </Svg>
  );
};

/* ---------- the classroom ---------- */
type ClassState = {
  board: string[];
  dream: number; // thought bubble 0..1
  point: number; // teacher points at you 0..1
  stare: number; // classmates look at you 0..1
  you: Partial<PipPose>;
  teacher?: Partial<PipPose>;
  clap?: number;
  spot?: number; // spotlight on you
};
const Classroom: React.FC<{t: number; s: ClassState}> = ({t, s}) => {
  const youX = 400;
  const dreamEmoji = ['🍕', '🎮', '🏖️', '😴'][Math.floor(t * 1.3) % 4];
  const clapping = (s.clap ?? 0) > 0.01;
  const mate = (id: string, x: number, pal: Partial<PipPalette>, ph: number) => (
    <Pip
      id={id}
      t={t + ph}
      antenna={false}
      palette={pal}
      pose={{
        x,
        y: 680,
        scale: 0.48,
        lookX: s.stare > 0.5 ? (x < youX ? 0.9 : -0.9) : 0,
        lookY: s.stare > 0.5 ? 0 : -0.5,
        smile: clapping ? 0.8 : s.stare > 0.5 ? 0.1 : 0.2,
        mouthOpen: s.stare * 0.3,
        browL: 0.7 + s.stare * 0.3,
        browR: 0.7 + s.stare * 0.3,
        lid: s.stare > 0.5 ? 0 : 0.35,
        handL: clapping ? [-40 - Math.abs(Math.sin(t * 14 + ph)) * 60, -60] : [-212, 110],
        handR: clapping ? [40 + Math.abs(Math.sin(t * 14 + ph)) * 60, -60] : [212, 110],
      }}
    />
  );
  return (
    <g transform="translate(450 380) scale(1.3) translate(-450 -380)">
      <ClassroomBG t={t} board={s.board} />
      {mate('m1', 200, GREEN, 0.3)}
      <Pip id="cYou" t={t} pose={{x: youX, y: 685, scale: 0.48, antennaGlow: 0.8, ...s.you}} holding={<Sweat t={t} amount={(s.you.blush ?? 0) > 0.8 ? 1 : 0} />} />
      {mate('m2', 600, YELLOW, 0.8)}
      <SchoolDesk x={200} y={610} w={180} />
      <SchoolDesk x={youX} y={610} w={180} />
      <SchoolDesk x={600} y={610} w={180} />
      {/* teacher, with glasses and a pointer */}
      <Pip
        id="teacher"
        t={t + 1.3}
        antenna={false}
        palette={BLUE}
        pose={{x: 740, y: 655, scale: 0.5, lookX: -0.8, lookY: 0.1, smile: 0.3, browL: 0.6, browR: 0.6, handL: [mix(-212, -205, s.point), mix(110, -30, s.point)], handR: [212, 110], ...s.teacher}}
        holding={
          <>
            <Glasses />
            <line x1={mix(-212, -205, s.point)} y1={mix(110, -30, s.point)} x2={mix(-212, -205, s.point) + mix(-40, -300, s.point)} y2={mix(110, -30, s.point) + mix(150, -40, s.point)} stroke="#7A4E33" strokeWidth={14} strokeLinecap="round" />
          </>
        }
      />
      {/* daydream bubble */}
      {s.dream > 0.01 && (
        <g opacity={s.dream} transform={`translate(${youX + 90} 330) scale(${0.6 + 0.4 * s.dream})`}>
          <circle cx={-70} cy={150} r={12} fill="#fff" stroke="#120C33" strokeWidth={4} />
          <circle cx={-45} cy={115} r={20} fill="#fff" stroke="#120C33" strokeWidth={4} />
          <ellipse cx={20} cy={30} rx={95} ry={70} fill="#fff" stroke="#120C33" strokeWidth={5} />
          <text x={20} y={58} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={78}>
            {dreamEmoji}
          </text>
        </g>
      )}
      {s.stare > 0.01 &&
        [200, 600].map((x) => (
          <text key={x} x={x} y={430} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={54} opacity={clamp(s.stare * 2)} transform={`translate(0 ${(1 - s.stare) * 30})`}>
            👀
          </text>
        ))}
      {s.point > 0.5 && s.point < 1.5 && (s.you.mouthOpen ?? 0) > 0.2 && (
        <text x={youX} y={440} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={100} fill={C.red} stroke="#120C33" strokeWidth={10} paintOrder="stroke">
          !
        </text>
      )}
      {(s.spot ?? 0) > 0.01 && (
        <g opacity={s.spot}>
          <defs>
            <radialGradient id="spot" cx={youX / 900} cy={600 / 760} r="0.32">
              <stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.72" />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={900} height={760} fill="url(#spot)" />
        </g>
      )}
      {clapping &&
        [0, 1, 2, 3].map((k) => {
          const p = (((t * 1.2 + k / 4) % 1) + 1) % 1;
          return (
            <text key={k} x={[170, 230, 570, 630][k]} y={500 - p * 120} textAnchor="middle" fontFamily='"Noto Color Emoji"' fontSize={44} opacity={(s.clap ?? 0) * (1 - p)}>
              👏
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
  const point = ease.out(prog(t, A.name - 0.15, A.name + 0.25));
  const stare = springAt(t, A.everyone - 0.05, {damping: 10});
  const shock = ease.out(prog(t, A.name - 0.05, A.name + 0.2));
  const noIdea = t > A.idea - 0.1;
  const s: ClassState = {
    board: noIdea ? ['Q: ? ? ?', '😶'] : ['2x + 5 = ?', 'MONDAY 😩'],
    dream: 1 - ease.in(prog(t, A.name - 0.2, A.name + 0.05)),
    point,
    stare,
    you: {
      lookX: shock > 0.5 ? 0.6 : 0,
      lookY: shock > 0.5 ? 0 : -0.7,
      lid: shock > 0.5 ? 0 : 0.5,
      smile: shock > 0.5 ? -0.3 : 0.6,
      mouthOpen: shock * 0.5,
      browL: shock > 0.5 ? 1 : 0.3,
      browR: shock > 0.5 ? 1 : 0.3,
      browAngry: shock * -0.6,
      blush: 0.3 + stare * 0.7,
      tilt: shock > 0.5 ? 0 : Math.sin(t * 1.5) * 8,
      handL: [-212, 110],
      handR: shock > 0.5 ? [212, 110] : [120, -20],
    },
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, -0.15, {damping: 14})} label="📍 CLASS, 9:03 AM">
        <Classroom t={t} s={s} />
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
      <ChoiceCard x={540} y={790} s={cardA} letter="A" text={'SAY “I AGREE” 😎'} color={C.cyan} rot={-2 + wig * 1.5} />
      <ChoiceCard x={540} y={1050} s={cardB} letter="B" text="“CAN YOU REPEAT THAT?” 😅" color={C.pink} rot={2 - wig * 1.5} />
    </Stage>
  );
};

const ShotA: React.FC<{t: number}> = ({t}) => {
  const a = A.aStart - 0.1;
  const b = A.bStart - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const doomed = t > A.today - 0.1;
  const s: ClassState = {
    board: doomed ? ['PRESENTER:', 'YOU 😱'] : ['Q: ? ? ?', '😶'],
    dream: 0,
    point: t > A.great ? 1 : 0.4,
    stare: 1,
    clap: t > A.everyone2 - 0.2 ? 1 : 0,
    spot: ease.inOut(prog(t, A.today - 0.15, A.today + 0.3)),
    you: {
      lookX: 0.6,
      smile: doomed ? -0.5 : 0.75,
      smirk: doomed ? 0 : 0.5,
      lid: doomed ? 0 : 0.3,
      mouthOpen: doomed ? 0.45 : 0,
      browL: doomed ? 1 : 0.5,
      browR: doomed ? 1 : 0.9,
      browAngry: doomed ? -0.7 : 0,
      blush: doomed ? 1 : 0.4,
      handR: t > A.agree - 0.1 && !doomed ? [150, -120] : [212, 110],
      handL: [-212, 110],
    },
    teacher: {smile: t > A.smiles - 0.1 ? 0.9 : 0.3, happyEyes: t > A.smiles - 0.1 ? 0.6 : 0},
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label={'A: “I AGREE” 😎'} labelColor={C.cyan}>
        <Classroom t={t} s={s} />
        <Bubble x={330} y={360} s={win(t, A.agree - 0.05, A.smiles - 0.05)} text="I agree 👍" tail={-1} size={60} />
        <Bubble x={470} y={330} s={win(t, A.great - 0.1, A.today - 0.05)} text="great! you present first 😊" tail={1} size={48} />
      </ScenePanel>
      <BigText x={540} y={1290} s={win(t, A.today - 0.05, b)} text="TODAY. IN FRONT OF EVERYONE 😱" color={C.yellow} size={60} />
    </Stage>
  );
};

const ShotB: React.FC<{t: number}> = ({t}) => {
  const a = A.bStart - 0.1;
  const b = A.so - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const busted = t > A.busted - 0.1;
  const s: ClassState = {
    board: ['Q: WERE YOU', 'LISTENING? 🤨'].map((l, i) => (t > A.question - 0.1 || i > 5 ? l : i === 0 ? 'Q: ? ? ?' : '😶')),
    dream: 0,
    point: 1,
    stare: 1,
    you: {
      lookX: 0.6,
      smile: busted ? -0.6 : 0.2,
      mouthW: 0.8,
      mouthOpen: busted ? 0.3 : 0,
      browL: 0.95,
      browR: 0.95,
      browAngry: -0.6,
      blush: busted ? 1 : 0.6,
      handR: t > A.repeat - 0.1 && t < A.question ? [150, -120] : [212, 110],
      handL: [-212, 110],
    },
    teacher: {smile: t > A.question - 0.1 ? 0.1 : 0.3, smirk: t > A.question - 0.1 ? 0.5 : 0, lid: t > A.question - 0.1 ? 0.35 : 0, browR: 0.95},
  };
  return (
    <Stage style={st}>
      <ScenePanel x={540} y={850} s={springAt(t, a, {damping: 13})} label={'B: “REPEAT THAT?” 😅'} labelColor={C.pink}>
        <Classroom t={t} s={s} />
        <Bubble x={420} y={360} s={win(t, A.repeat - 0.15, A.teacherB)} text="can you repeat that? 😅" tail={-1} size={50} />
        <Bubble x={520} y={360} s={win(t, A.question - 0.1, b)} text="were you listening? 🤨" tail={1} size={54} />
        {busted &&
          ['O', 'O', 'O', 'H'].map((ch, i) => (
            <text key={i} x={80 + i * 44} y={500 - Math.min(40, (t - A.busted) * 60) + Math.sin(t * 8 + i) * 6} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={60} fill={C.yellow} stroke="#120C33" strokeWidth={9} paintOrder="stroke">
              {ch}
            </text>
          ))}
      </ScenePanel>
      <Stamp x={540} y={1000} t={t} at={A.busted - 0.05} text="BUSTED" color={C.red} size={140} tint="rgba(18,12,51,0.88)" />
    </Stage>
  );
};

const CS = ['C: pretend to sneeze 🤧', 'C: "same as them" 👉', 'C: faint dramatically 😵', 'C: "great question!" 🧐'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.so - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const cards = springAt(t, a + 0.05, {damping: 11, stiffness: 200});
  const card = springAt(t, A.comment - 0.1, {damping: 11, stiffness: 200});
  const cyc = Math.floor((t - A.comment) / 0.45);
  const answer = t < A.secret - 0.05 ? (cyc % 2 ? 'B 😅' : 'A 😎') : CS[Math.max(0, Math.floor((t - A.secret + 0.05) / 0.6)) % CS.length];
  return (
    <Stage style={st}>
      <BigText x={540} y={480} s={springAt(t, a + 0.05, {damping: 10, stiffness: 220})} text="A OR B?" color={C.yellow} size={120} />
      <div style={{position: 'absolute', left: 540, top: 690, transform: `translate(-50%, -50%) scale(${cards})`, opacity: clamp(cards * 2), display: 'flex', gap: 30}}>
        {[
          {l: 'A', c: C.cyan, e: '😎'},
          {l: 'B', c: C.pink, e: '😅'},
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
  [A.name - 0.1, 'thud', 0.45],
  [A.everyone - 0.05, 'whoosh-down', 0.3],
  [A.idea - 0.1, 'glitch', 0.25],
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
  [A.agree - 0.05, 'pop', 0.3],
  [A.great - 0.1, 'ding', 0.3],
  [A.today - 0.1, 'thud', 0.45],
  [A.everyone2 - 0.2, 'blips', 0.25],
  [A.bStart - 0.1, 'whoosh', 0.3],
  [A.repeat - 0.15, 'pop', 0.3],
  [A.question - 0.1, 'boing', 0.3],
  [A.busted - 0.05, 'thud', 0.5],
  [A.so - 0.1, 'whoosh', 0.3],
  [A.comment - 0.1, 'pop-high', 0.3],
];
const musicMul = (t: number) => 1 - prog(t, A.three - 0.4, A.pause) + prog(t, A.aStart - 0.3, A.aStart + 0.4);

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const WhatWouldYouDo03: React.FC<{coverAt?: number}> = ({coverAt}) => {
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
      <TitleChip t={t} episode="WHAT WOULD YOU DO? #3" line1="THE TEACHER SAID" line2="YOUR NAME 💀" />
      {coverAt === undefined && (
        <Captions t={t} words={words} chunks={chunks} y={1238} scale={0.8} hidden={(tt) => (tt > A.what - 0.1 && tt < A.aStart - 0.1) || (tt > A.today - 0.1 && tt < A.bStart - 0.1) || tt > A.so - 0.1} emphasis={['name', 'everyone', 'idea', 'agree', 'present', 'today', 'listening', 'busted']} />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/wwyd03/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
