import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/exp02/timing.json';
import tonesData from '../../../public/episodes/exp02/tones.json';
import {Pip, PipPose} from '../../character/Pip';
import {Background, Grain} from '../../components/Background';
import {Headphones, PitchCircle, ToneOrb} from '../../components/Experiment';
import {Captions, TitleChip} from '../../components/Hud';
import {Pill, Stamp} from '../../components/Props';
import {clamp, ease, FPS, kf, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * EXPERIMENT #02 — the tritone paradox (Deutsch, 1986).
 * Two Shepard tones (every octave of a pitch class at once, under a fixed spectral envelope) half an
 * octave apart: D then G#. There is no "shorter way round", so whether the step sounds like it rises
 * or falls depends on the listener, and Deutsch found that the answer is consistent per person and
 * correlates with the language/dialect they grew up with. The pair plays twice (scripts/assemble_exp02.py).
 * The visuals never hint at a direction: both note orbs sit at the same height.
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
  throw new Error(`EXP02: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const EXP02_DURATION = Math.ceil((timing.duration + 0.6) * FPS);
const END = EXP02_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  head: at('headphones'),
  two: at('two'),
  up: at('up'),
  down: at('down'),
  got: at('got'),
  heres: at("here's"),
  weird: at('weird'),
  tons: at('tons'),
  opposite: at('opposite'),
  the: at('the', 3),
  jump: at('jump'),
  half: at('half'),
  guess: at('guess'),
  scientists: at('scientists'),
  language: at('language'),
  so: at('so', 2),
  comment: at('comment'),
  up3: at('up', 3),
  down2: at('down', 2),
  plus: at('plus'),
  flag: at('flag'),
  results: at('results'),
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

/* A — the setup and the listening test */
const ShotTest: React.FC<{t: number}> = ({t}) => {
  const b = A.heres - 0.05;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  const phones = ease.out(prog(t, A.head + 0.05, A.head + 0.5));
  const listen = ease.inOut(prog(t, T0 - 0.5, T0 - 0.1)) * (1 - ease.inOut(prog(t, T_END + 0.2, A.got - 0.05)));
  const orbs = springAt(t, A.two - 0.05, {damping: 11}) * (1 - ease.in(prog(t, A.got - 0.15, A.got + 0.1)));
  const vote = springAt(t, A.got - 0.05, {damping: 10, stiffness: 200});
  const qUp = win(t, A.up - 0.05, A.got - 0.1) * mix(1, 0.55, listen);
  const qDown = win(t, A.down - 0.05, A.got - 0.1) * mix(1, 0.55, listen);
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1760,
    scale: 0.95,
    lookX: 0,
    lookY: mix(0, -0.4, listen),
    lid: listen * 0.8,
    browL: mix(0.6, 0.9, listen),
    browR: mix(0.6, 0.9, listen),
    smile: mix(0.55, 0.15, listen),
    smirk: vote * 0.4,
    talk: talkAt(t) * 0.9,
    handL: t < A.two ? [-205, -40] : [-212, 118],
    handR: listen > 0.3 ? [mix(212, 205, listen), mix(118, -40, listen)] : t > A.two && t < A.up ? [235, -60] : [212, 118],
    antennaGlow: 0.6 + listen * 0.4,
    blush: 0.35,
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
      <BigText x={540} y={600} s={win(t, A.head + 0.1, A.two - 0.1)} text={'HEADPHONES\nON'} color={C.cyan} size={120} />
      <BigText x={540} y={540} s={qUp * (1 - vote) * (1 - listen)} text="UP" color={C.lime} size={104} rot={-4} />
      <BigText x={540} y={640} s={qDown * (1 - vote) * (1 - listen)} text="OR DOWN?" color={C.pink} size={84} rot={3} />
      {listen > 0.01 && (
        <div style={{position: 'absolute', left: 540, top: 560, transform: `translate(-50%, -50%) scale(${0.9 + listen * 0.1})`, opacity: listen, textAlign: 'center'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: '#fff', WebkitTextStroke: '14px #120C33', paintOrder: 'stroke fill', lineHeight: 1}}>LISTEN…</div>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 32, letterSpacing: 5, color: C.yellow, marginTop: 16}}>PLAY {playNo} OF 2</div>
        </div>
      )}
      {vote > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 700, transform: `translate(-50%, -50%) scale(${vote})`, opacity: clamp(vote * 2), display: 'flex', gap: 40}}>
          {[
            {label: 'UP', color: C.lime, d: 1},
            {label: 'DOWN', color: C.pink, d: -1},
          ].map((o, i) => (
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

/* the crowd of listeners: same two notes, split answers */
const CROWD: (1 | -1)[] = [1, -1, -1, 1, -1, 1, 1, -1, 1, -1, 1, 1, -1, -1, 1, -1, 1, -1, -1, 1, 1, -1, 1, -1];

/* B — "tons of you heard the exact opposite" */
const ShotSplit: React.FC<{t: number}> = ({t}) => {
  const a = A.heres - 0.05;
  const b = A.the - 0.08;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.3,
    browL: 0.95,
    browR: 0.7,
    browAngry: -0.2,
    smile: 0.45,
    mouthOpen: t > A.opposite ? 0.25 : 0,
    talk: talkAt(t) * 0.9,
    handL: [-235, -60],
    handR: [235, -60],
    antennaGlow: 0.9,
    blush: 0.4,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.05, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="b" t={t} pose={pose} holding={<Headphones on={1} />} />
        {CROWD.map((d, i) => {
          const s = springAt(t, A.tons - 0.1 + i * 0.03, {damping: 10, stiffness: 240});
          if (s < 0.001) return null;
          const col = i % 8;
          const row = Math.floor(i / 8);
          const x = 112 + col * 122;
          const y = 730 + row * 140 + (col % 2) * 22;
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
      <BigText x={540} y={540} s={win(t, A.weird - 0.1, b)} text="THE WEIRD PART:" color={C.yellow} size={92} />
      <Pill x={540} y={1170} s={springAt(t, A.tons + 0.5, {damping: 12})} text="SAME 2 NOTES · OPPOSITE ANSWERS" bg="#fff" size={36} />
      <Stamp x={540} y={870} t={t} at={A.opposite} text="?!" color={C.yellow} size={130} tint="rgba(18,12,51,0.88)" />
    </Stage>
  );
};

/* C — exactly half an octave: no shorter way round, so your brain guesses */
const LANGS = [
  {text: 'HELLO', x: 200, y: 560},
  {text: 'HOLA', x: 880, y: 560},
  {text: 'BONJOUR', x: 190, y: 1090},
  {text: 'XIN CHÀO', x: 870, y: 1090},
  {text: 'OLÁ', x: 120, y: 820},
  {text: 'HALLO', x: 960, y: 820},
];
const ShotCircle: React.FC<{t: number}> = ({t}) => {
  const a = A.the - 0.08;
  const b = A.so - 0.08;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const circ = springAt(t, a, {damping: 12, stiffness: 160});
  const arcs = ease.inOut(prog(t, A.half - 0.1, A.half + 0.9));
  const shrink = ease.inOut(prog(t, A.language - 0.3, A.language + 0.2));
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.45,
    browL: 0.7,
    browR: 0.7,
    smile: 0.5,
    talk: talkAt(t) * 0.9,
    handL: [-212, 118],
    handR: t > A.guess && t < A.scientists ? [200, -150] : [212, 118],
    tilt: t > A.guess && t < A.scientists ? Math.sin((t - A.guess) * 5) * 6 : 0,
    antennaGlow: 0.9,
    blush: 0.35,
  };
  const sci = win(t, A.scientists - 0.05, b);
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="c" t={t} pose={pose} holding={<Headphones on={1} />} />
        <PitchCircle x={540} y={830} r={mix(230, 190, shrink)} s={circ} a={2} b={8} arcs={arcs} t={t} />
      </Svg>
      {t > A.guess - 0.1 && t < A.scientists && (
        <div style={{position: 'absolute', left: 540, top: 1200, transform: 'translate(-50%, -50%)', display: 'flex', gap: 24, opacity: clamp((t - A.guess + 0.1) * 5)}}>
          {['UP?', 'DOWN?'].map((l, i) => {
            const on = Math.floor((t - A.guess) * 4) % 2 === i;
            return (
              <div key={l} style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 60, padding: '8px 30px', borderRadius: 999, background: on ? (i ? C.pink : C.lime) : 'rgba(255,255,255,0.12)', color: on ? '#120C33' : 'rgba(255,255,255,0.6)', border: '5px solid #120C33'}}>
                {l}
              </div>
            );
          })}
        </div>
      )}
      <Pill x={540} y={1200} s={sci} text="DIANA DEUTSCH · 1986" bg={C.yellow} size={40} />
      {LANGS.map((l, i) => {
        const s = springAt(t, A.language - 0.15 + i * 0.07, {damping: 9, stiffness: 220}) * (1 - ease.in(prog(t, b - 0.2, b)));
        return s > 0.001 ? (
          <div key={l.text} style={{position: 'absolute', left: l.x, top: l.y + Math.sin(t * 3 + i) * 8, transform: `translate(-50%, -50%) scale(${s}) rotate(${i % 2 ? 4 : -4}deg)`, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 40, color: '#120C33', background: [C.cyan, C.lime, C.pink, C.yellow, C.orange, '#fff'][i], padding: '12px 26px', borderRadius: 26, border: '5px solid #120C33', whiteSpace: 'nowrap'}}>
            {l.text}
          </div>
        ) : null;
      })}
    </Stage>
  );
};

/* D — comment UP or DOWN + your flag */
const FLAGS = ['🇮🇳', '🇺🇸', '🇧🇷', '🇬🇧', '🇵🇭', '🇳🇬', '🇩🇪', '🇮🇩', '🇲🇽', '🇵🇰'];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = A.so - 0.08;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const card = springAt(t, A.comment - 0.1, {damping: 11, stiffness: 200});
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
    handR: t > A.comment && t < A.results ? [235, -90] : [212, 118],
    antennaGlow: 1,
    blush: 0.45,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [END, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="d" t={t} pose={pose} holding={<Headphones on={1} glow={0.5} />} />
        <Arrow x={160} y={560} dir={1} s={springAt(t, A.up3 - 0.05, {damping: 10})} color={C.lime} size={0.7} />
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
      <Stamp x={540} y={1130} t={t} at={A.results - 0.05} text="RESULTS SOON" color={C.lime} size={84} tint="rgba(141,255,106,0.10)" />
    </Stage>
  );
};

const CUES: Cue[] = [
  [A.head + 0.4, 'pop', 0.35],
  [A.two - 0.05, 'pop-high', 0.3],
  [A.up - 0.05, 'tick', 0.25],
  [A.down - 0.05, 'tock', 0.25],
  [A.got - 0.05, 'ding', 0.35],
  [A.heres - 0.08, 'whoosh', 0.3],
  [A.tons - 0.1, 'blips', 0.25],
  [A.opposite, 'boing', 0.35],
  [A.the - 0.1, 'whoosh', 0.25],
  [A.half - 0.05, 'riser', 0.2],
  [A.scientists - 0.05, 'pop', 0.3],
  [A.language - 0.15, 'blips', 0.25],
  [A.so - 0.1, 'whoosh', 0.25],
  [A.comment - 0.1, 'pop-high', 0.3],
  [A.results - 0.05, 'thud', 0.4],
];
/* no music under the test tones */
const musicMul = (t: number) => (t < T0 ? 1 - prog(t, T0 - 1.4, T0 - 0.3) : t < A.got ? 0 : prog(t, A.got - 0.1, A.got + 0.8));

export const Experiment02: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const listening = clamp(Math.min((t - T0 + 0.5) / 0.4, (A.got - t) / 0.4));
  return (
    <AbsoluteFill style={{background: C.bg0}}>
      <Background t={t} hue={listening * -40} glow={1 - listening * 0.4} />
      <ShotTest t={t} />
      <ShotSplit t={t} />
      <ShotCircle t={t} />
      <ShotCTA t={t} />
      <TitleChip t={t} episode="EXPERIMENT #02" line1="DID IT GO" line2="UP OR DOWN?" />
      {coverAt === undefined && (
        <Captions
          t={t}
          words={words}
          chunks={chunks}
          y={t < A.heres - 0.05 ? 1040 : 1330}
          hidden={(tt) => tt > A.comment - 0.1 && tt < A.results - 0.1}
          emphasis={['headphones', 'up', 'down', 'answer', 'opposite', 'half', 'octave', 'guess', 'language', 'flag', 'results']}
        />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/exp02/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
