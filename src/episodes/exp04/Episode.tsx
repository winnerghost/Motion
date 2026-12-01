import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/exp04/timing.json';
import tonesData from '../../../public/episodes/exp04/tones.json';
import {Pip, PipPose} from '../../character/Pip';
import {Background, Grain} from '../../components/Background';
import {Headphones, PitchCircle, ToneOrb} from '../../components/Experiment';
import {Captions, TitleChip} from '../../components/Hud';
import {Pill, Stamp} from '../../components/Props';
import {clamp, ease, FPS, kf, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * EXPERIMENT #02, ROUND 2 — the tritone paradox again, with a different pair: B then F.
 * Round 1 (exp02) used D -> G#. Deutsch (1986, 1991) found each listener hears these octave-ambiguous
 * Shepard-tone tritones rise or fall depending on the pitch classes, so moving the pair round the
 * pitch circle (here by a quarter turn) flips the answer for some listeners. Audio built by
 * scripts/assemble_updown.py. The visuals never hint at a direction: both note orbs sit at the same height.
 */

const words = timing.words;
const chunks = timing.chunks;
const env = timing.env;
const TONES = tonesData.tones;
const TONE = tonesData.tone;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const word = (w: string, nth = 1) => {
  let n = 0;
  for (const x of words) {
    if (norm(x.text) === norm(w) && ++n === nth) return x;
  }
  throw new Error(`EXP04: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const EXP04_DURATION = Math.ceil((timing.duration + 0.6) * FPS);
const END = EXP04_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  sound: at('sound'),
  round: at('round'),
  two: at('two', 2),
  newW: at('new'),
  up: at('up'),
  down: at('down'),
  got: at('got'),
  over: at('over'),
  four: at('four'),
  answered: at('answered'),
  these: at('these'),
  half: at('half'),
  right: at('right'),
  brain: at('brain'),
  opposite: at('opposite'),
  comment: at('comment'),
  up2: at('up', 2),
  down2: at('down', 2),
  plus: at('plus'),
  missed: at('missed'),
  its: at("it's"),
};
const T0 = TONES[0].at;
const T_END = TONES[TONES.length - 1].at + TONE;

const BigText: React.FC<{x: number; y: number; s: number; text: string; color?: string; size?: number; rot?: number}> = ({x, y, s, text, color = C.yellow, size = 110, rot = -3}) =>
  s > 0.001 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`,
        opacity: clamp(s * 2),
        fontFamily: FONT_DISPLAY,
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

/** a chunky arrow, pointing up (dir 1) or down (dir -1), drawn around (x, y) */
const Arrow: React.FC<{x: number; y: number; dir: 1 | -1; s: number; color: string; size?: number}> = ({x, y, dir, s, color, size = 1}) =>
  s > 0.001 ? (
    <g transform={`translate(${x} ${y}) scale(${s * size} ${s * size * dir})`} opacity={clamp(s * 2)}>
      <path d="M 0 -90 L 78 0 L 30 0 L 30 80 L -30 80 L -30 0 L -78 0 Z" fill={color} stroke="#120C33" strokeWidth={14} strokeLinejoin="round" />
    </g>
  ) : null;

/** 0..1 while the tone that starts at `a` is sounding */
const toneOn = (t: number, a: number) => (t >= a - 0.01 && t < a + TONE + 0.06 ? 1 - prog(t, a + TONE - 0.05, a + TONE + 0.06) : 0);


const UPDOWN = [
  {label: 'UP', color: C.lime, d: 1},
  {label: 'DOWN', color: C.pink, d: -1},
];

/* A — "Sound on. Round two! Two NEW notes. Up... or down?" + the test, then the vote */
const ShotTest: React.FC<{t: number}> = ({t}) => {
  const b = A.over - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  const phones = ease.out(prog(t, A.sound + 0.05, A.sound + 0.5));
  const listen = ease.inOut(prog(t, T0 - 0.5, T0 - 0.1)) * (1 - ease.inOut(prog(t, T_END + 0.2, A.got - 0.05)));
  const orbs = springAt(t, A.two - 0.05, {damping: 11}) * (1 - ease.in(prog(t, A.got - 0.15, A.got + 0.1)));
  const fresh = springAt(t, A.newW - 0.05, {damping: 8, stiffness: 260}) * (1 - ease.in(prog(t, A.up - 0.3, A.up - 0.1)));
  const vote = springAt(t, A.got - 0.05, {damping: 10, stiffness: 200});
  const qUp = win(t, A.up - 0.05, A.got - 0.1) * mix(1, 0.55, listen);
  const qDown = win(t, A.down - 0.05, A.got - 0.1) * mix(1, 0.55, listen);
  const r2 = springAt(t, A.round - 0.05, {damping: 7, stiffness: 240});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1760,
    scale: 0.95,
    lookX: 0,
    lookY: t < A.sound + 0.45 ? -0.5 : mix(0, -0.4, listen),
    lid: listen * 0.8,
    browL: mix(0.6, 0.9, listen),
    browR: mix(0.6, 0.9, listen),
    smile: mix(0.6, 0.15, listen),
    smirk: vote * 0.4,
    talk: talkAt(t) * 0.9,
    hop: t > A.round && t < A.round + 0.9 ? Math.max(0, Math.sin((t - A.round) * 7)) * 34 : 0,
    happyEyes: t > A.round && t < A.two ? 0.8 : 0,
    handL: t < A.two ? [-230, -120] : [-212, 118],
    handR: listen > 0.3 ? [mix(212, 205, listen), mix(118, -40, listen)] : t < A.two ? [230, -120] : t < A.up ? [235, -60] : [212, 118],
    antennaGlow: 0.6 + listen * 0.4,
    blush: 0.4,
  };
  const playing = TONES.reduce((m, x) => Math.max(m, toneOn(t, x.at)), 0);
  const playNo = t < TONES[2].at - 0.3 ? 1 : 2;
  return (
    <Stage style={st} camera={cam(kf(t, [[0, 1.0], [T0 - 0.3, 1.03, ease.inOut], [T_END, 1.06, ease.linear], [b, 1.0, ease.out]]), 540, 960)}>
      <Svg>
        <Pip id="a" t={t} pose={pose} holding={<Headphones on={phones} glow={playing} />} />
        <ToneOrb x={290} y={830} s={orbs * 1.35} on={Math.max(toneOn(t, TONES[0].at), toneOn(t, TONES[2].at))} label="1" color={C.yellow} t={t} />
        <ToneOrb x={790} y={830} s={orbs * 1.35} on={Math.max(toneOn(t, TONES[1].at), toneOn(t, TONES[3].at))} label="2" color={C.cyan} t={t} />
        {orbs > 0.01 && (
          <text x={540} y={860} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={84} fill="#fff" stroke="#120C33" strokeWidth={12} paintOrder="stroke" opacity={orbs * mix(0.5, 1, listen)}>
            ?
          </text>
        )}
        <Arrow x={250} y={560} dir={1} s={qUp * (1 - vote)} color={C.lime} size={0.85} />
        <Arrow x={830} y={560} dir={-1} s={qDown * (1 - vote)} color={C.pink} size={0.85} />
      </Svg>
      {[290, 790].map((x, i) => (
        <Pill key={x} x={x + 70} y={700} s={fresh} text="NEW" bg={C.yellow} size={34} rot={i ? 8 : -8} />
      ))}
      <BigText x={540} y={600} s={win(t, A.sound + 0.1, A.round - 0.05)} text={'SOUND\nON'} color={C.cyan} size={130} />
      <BigText x={540} y={600} s={r2 * (1 - ease.in(prog(t, A.up - 0.35, A.up - 0.1)))} text="ROUND 2!" color={C.lime} size={150} rot={-5} />
      <BigText x={540} y={540} s={qUp * (1 - vote) * (1 - listen) * (t > A.up - 0.1 ? 1 : 0)} text="UP" color={C.lime} size={104} rot={-4} />
      <BigText x={540} y={640} s={qDown * (1 - vote) * (1 - listen)} text="OR DOWN?" color={C.pink} size={84} rot={3} />
      {listen > 0.01 && (
        <div style={{position: 'absolute', left: 540, top: 560, width: 900, transform: `translate(-50%, -50%) scale(${0.9 + listen * 0.1})`, opacity: listen, textAlign: 'center'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: '#fff', WebkitTextStroke: '14px #120C33', paintOrder: 'stroke fill', lineHeight: 1}}>LISTEN…</div>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: C.yellow, marginTop: 16}}>PLAY {playNo} OF 2</div>
        </div>
      )}
      {vote > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 700, transform: `translate(-50%, -50%) scale(${vote})`, opacity: clamp(vote * 2), display: 'flex', gap: 40}}>
          {UPDOWN.map((o, i) => (
            <div key={o.label} style={{width: 380, height: 380, borderRadius: 60, background: o.color, border: '10px solid #120C33', boxShadow: `0 20px 70px ${o.color}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `rotate(${i ? 3 : -3}deg) translateY(${Math.sin(t * 5 + i * 2) * 8}px)`}}>
              <svg width={180} height={180} viewBox="-100 -100 200 200" style={{transform: o.d < 0 ? 'scaleY(-1)' : undefined}}>
                <path d="M 0 -90 L 78 0 L 30 0 L 30 80 L -30 80 L -30 0 L -78 0 Z" fill="#120C33" />
              </svg>
              <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: '#120C33', lineHeight: 1}}>{o.label}</div>
            </div>
          ))}
        </div>
      )}
    </Stage>
  );
};

/* the round-1 answer wall (illustration: arrow tokens, no names or numbers per side) */
const CROWD: (1 | -1)[] = [1, -1, -1, 1, -1, 1, 1, -1, 1, -1, 1, 1, -1, -1, 1, -1, 1, -1, -1, 1, 1, -1, 1, -1];

/* B — "Over four hundred of you answered round one." */
const ShotRoundOne: React.FC<{t: number}> = ({t}) => {
  const a = A.over - 0.1;
  const b = A.these - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const count = Math.round(400 * ease.out(prog(t, A.four - 0.1, A.answered + 0.2)));
  const plus = springAt(t, A.answered + 0.2, {damping: 8, stiffness: 260});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.4,
    browL: 0.9,
    browR: 0.9,
    smile: 0.8,
    happyEyes: t > A.answered ? 0.6 : 0,
    talk: talkAt(t) * 0.9,
    handL: [-235, -80],
    handR: [235, -80],
    antennaGlow: 1,
    blush: 0.5,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.05, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="b" t={t} pose={pose} holding={<Headphones on={1} />} />
        {CROWD.map((d, i) => {
          const s = springAt(t, A.four - 0.1 + i * 0.04, {damping: 10, stiffness: 240});
          if (s < 0.001) return null;
          const col = i % 8;
          const row = Math.floor(i / 8);
          const x = 112 + col * 122;
          const y = 800 + row * 140 + (col % 2) * 22;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${(i % 3) * 4 - 4})`}>
              <rect x={-50} y={-50} width={100} height={100} rx={24} fill={d > 0 ? C.lime : C.pink} stroke="#120C33" strokeWidth={8} />
              <g transform={`scale(0.42 ${0.42 * d})`}>
                <path d="M 0 -90 L 78 0 L 30 0 L 30 80 L -30 80 L -30 0 L -78 0 Z" fill="#120C33" />
              </g>
            </g>
          );
        })}
      </Svg>
      {t > A.four - 0.15 && (
        <div style={{position: 'absolute', left: 540, top: 560, transform: 'translate(-50%, -50%) rotate(-3deg)', display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 190, lineHeight: 1, color: C.yellow, WebkitTextStroke: '26px #120C33', paintOrder: 'stroke fill'}}>{count}</span>
          <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 190, lineHeight: 1, color: C.yellow, WebkitTextStroke: '26px #120C33', paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${plus})`}}>+</span>
        </div>
      )}
      <Pill x={540} y={690} s={springAt(t, A.answered - 0.1, {damping: 12})} text="ANSWERS IN ROUND 1" bg="#fff" size={38} />
    </Stage>
  );
};

/* C — half an octave apart: no right answer, your brain picks... and some of you flipped */
const ShotCircle: React.FC<{t: number}> = ({t}) => {
  const a = A.these - 0.1;
  const b = A.comment - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const circ = springAt(t, a, {damping: 12, stiffness: 160});
  const arcs = ease.inOut(prog(t, A.half - 0.1, A.half + 0.9));
  const flip = springAt(t, A.opposite - 0.1, {damping: 10, stiffness: 200});
  const brain = win(t, A.brain - 0.05, A.opposite - 0.1);
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.45,
    browL: mix(0.7, 1, flip),
    browR: mix(0.7, 1, flip),
    smile: 0.5,
    mouthOpen: flip * 0.2,
    talk: talkAt(t) * 0.9,
    handL: [-212, 118],
    handR: t > A.brain && t < A.opposite ? [200, -150] : [212, 118],
    tilt: t > A.brain && t < A.opposite ? Math.sin((t - A.brain) * 5) * 6 : 0,
    antennaGlow: 0.9,
    blush: 0.35,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="c" t={t} pose={pose} holding={<Headphones on={1} />} />
        <PitchCircle x={540} y={mix(820, 760, flip)} r={mix(230, 190, flip)} s={circ} a={11} b={5} arcs={arcs} t={t} />
      </Svg>
      {t < A.brain - 0.05 && <Stamp x={540} y={1190} t={t} at={A.right - 0.05} text="NO RIGHT ANSWER" color={C.yellow} size={70} tint="rgba(18,12,51,0.85)" />}
      <Pill x={540} y={1190} s={brain} text="YOUR BRAIN PICKS ONE" bg={C.lime} size={44} />
      {flip > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 1150, transform: `translate(-50%, -50%) scale(${flip})`, opacity: clamp(flip * 2), display: 'flex', alignItems: 'center', gap: 22}}>
          {[
            {r: 'ROUND 1', ...UPDOWN[Math.floor(t * 2.5) % 2]},
            {r: 'ROUND 2', ...UPDOWN[(Math.floor(t * 2.5) + 1) % 2]},
          ].map((o, i) => (
            <React.Fragment key={o.r}>
              {i === 1 && <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 80, color: '#fff', WebkitTextStroke: '12px #120C33', paintOrder: 'stroke fill'}}>→</div>}
              <div style={{width: 300, borderRadius: 34, background: o.color, border: '8px solid #120C33', padding: '16px 0 18px', textAlign: 'center', transform: `rotate(${i ? 3 : -3}deg)`}}>
                <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: '#120C33'}}>{o.r}</div>
                <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 78, lineHeight: 1, color: '#120C33'}}>{o.label}</div>
              </div>
            </React.Fragment>
          ))}
        </div>
      )}
      <BigText x={540} y={1330} s={springAt(t, A.opposite + 0.15, {damping: 9, stiffness: 240})} text="FLIPPED?!" color={C.yellow} size={92} rot={-4} />
    </Stage>
  );
};

/* D — comment UP or DOWN + your flag; missed round one? it's on my channel */
const FLAGS = ['🇮🇳', '🇺🇸', '🇧🇷', '🇬🇧', '🇵🇭', '🇳🇬', '🇩🇪', '🇮🇩', '🇲🇽', '🇵🇰'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.comment - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const card = springAt(t, A.comment, {damping: 11, stiffness: 200});
  const cyc = t > A.plus ? Math.floor((t - A.plus) / 0.32) : -1;
  const dir = cyc >= 0 ? (cyc % 2 ? 'DOWN' : 'UP') : t > A.down2 - 0.05 ? 'DOWN' : 'UP';
  const flag = cyc >= 0 ? ` ${FLAGS[cyc % FLAGS.length]}` : '';
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.4,
    browL: 0.75,
    browR: 0.75,
    smirk: 0.35,
    smile: 0.7,
    talk: talkAt(t) * 0.9,
    handL: [-212, 118],
    handR: t > A.comment && t < A.missed ? [235, -90] : [212, 118],
    antennaGlow: 1,
    blush: 0.45,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [END, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="d" t={t} pose={pose} holding={<Headphones on={1} glow={0.5} />} />
        <Arrow x={160} y={560} dir={1} s={springAt(t, A.up2 - 0.05, {damping: 10})} color={C.lime} size={0.7} />
        <Arrow x={920} y={560} dir={-1} s={springAt(t, A.down2 - 0.05, {damping: 10})} color={C.pink} size={0.7} />
      </Svg>
      <BigText x={540} y={560} s={springAt(t, a + 0.05, {damping: 11})} text="COMMENT" color="#fff" size={92} rot={-2} />
      {card > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 840, width: 860, transform: `translate(-50%, -50%) scale(${card})`, opacity: clamp(card * 2)}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.ink, background: C.yellow, display: 'inline-block', padding: '8px 22px 9px', borderRadius: 999, marginLeft: 26, marginBottom: -8, position: 'relative', zIndex: 1}}>YOUR ANSWER + YOUR FLAG</div>
          <div style={{background: '#fff', borderRadius: 44, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 30, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
            <div style={{width: 110, height: 110, flex: '0 0 110px', borderRadius: 999, background: 'linear-gradient(135deg, #FF4F8B, #8C7DFF)', color: '#fff', fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 56, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Y</div>
            <div style={{fontFamily: `${FONT_DISPLAY}, "Noto Color Emoji"`, fontWeight: 700, fontSize: 120, lineHeight: 1, color: dir === 'UP' ? '#2E9E1F' : '#E0336F', whiteSpace: 'nowrap'}}>
              {dir}
              <span style={{fontSize: 110}}>{flag}</span>
            </div>
          </div>
        </div>
      )}
      <Stamp x={540} y={1120} t={t} at={A.missed - 0.05} text="MISSED ROUND 1?" color={C.cyan} size={72} tint="rgba(18,12,51,0.85)" />
      <Pill x={540} y={1290} s={springAt(t, A.its - 0.05, {damping: 10, stiffness: 220})} text="▶  IT'S ON MY CHANNEL" bg={C.yellow} size={44} />
    </Stage>
  );
};

const CUES: Cue[] = [
  [A.sound + 0.4, 'pop', 0.35],
  [A.round - 0.05, 'boing', 0.35],
  [A.two - 0.05, 'pop-high', 0.3],
  [A.newW - 0.05, 'ding', 0.25],
  [A.up - 0.05, 'tick', 0.25],
  [A.down - 0.05, 'tock', 0.25],
  [A.got - 0.05, 'ding', 0.35],
  [A.over - 0.1, 'whoosh', 0.3],
  [A.four - 0.1, 'blips', 0.3],
  [A.these - 0.1, 'whoosh', 0.25],
  [A.half - 0.05, 'riser', 0.2],
  [A.right - 0.05, 'thud', 0.3],
  [A.brain - 0.05, 'pop', 0.3],
  [A.opposite - 0.1, 'boing', 0.35],
  [A.comment - 0.1, 'pop-high', 0.3],
  [A.missed - 0.05, 'thud', 0.35],
  [A.its - 0.05, 'pop', 0.3],
];
/* no music under the test tones */
const musicMul = (t: number) => (t < T0 ? 1 - prog(t, T0 - 1.4, T0 - 0.3) : t < A.got ? 0 : prog(t, A.got - 0.1, A.got + 0.8));

export const Experiment04: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const listening = clamp(Math.min((t - T0 + 0.5) / 0.4, (A.got - t) / 0.4));
  return (
    <AbsoluteFill style={{background: C.bg0}}>
      <Background t={t} hue={listening * -40} glow={1 - listening * 0.4} />
      <ShotTest t={t} />
      <ShotRoundOne t={t} />
      <ShotCircle t={t} />
      <ShotCTA t={t} />
      <TitleChip t={t} episode="EXPERIMENT #02 · ROUND 2" line1="NEW NOTES:" line2="UP OR DOWN?" />
      {coverAt === undefined && (
        <Captions
          t={t}
          words={words}
          chunks={chunks}
          y={t < A.over - 0.1 ? 1040 : 1330}
          hidden={(tt) => tt < A.over - 0.1 ? tt < A.up - 0.1 : tt > A.opposite - 0.1}
          emphasis={['new', 'up', 'down', 'four', 'hundred', 'half', 'octave', 'right', 'brain', 'opposite', 'flag']}
        />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/exp04/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
