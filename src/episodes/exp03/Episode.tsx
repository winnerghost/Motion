import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import stim from '../../../public/episodes/exp03/stim.json';
import timing from '../../../public/episodes/exp03/timing.json';
import {Pip, PipPose} from '../../character/Pip';
import {Background, Grain} from '../../components/Background';
import {Headphones} from '../../components/Experiment';
import {TitleChip} from '../../components/Hud';
import {Stamp} from '../../components/Props';
import {clamp, ease, FPS, kf, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * EXPERIMENT #03 — Deutsch's octave illusion (1974).
 * 400 Hz and 800 Hz tones alternate every 250 ms and the two ears always get opposite tones, so
 * each ear hears BOTH. Most people instead hear one tone hopping between the ears: high in one ear,
 * low in the other. Right-handers tend to put the high tone on the right, and swapping the
 * headphones round usually doesn't move it. scripts/assemble_exp03.py splices the 5-second stereo
 * test into Pip's narration after his countdown; it plays as its own layer (stim.wav), so the voice
 * track and the lip sync never contain the tones. Every spoken line is also on screen as big text,
 * so there are no separate captions. The visuals never hint at a side: both ear cups glow
 * identically while the tones play.
 */

const words = timing.words;
const env = timing.env;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const word = (w: string, nth = 1) => {
  let n = 0;
  for (const x of words) {
    if (norm(x.text) === norm(w) && ++n === nth) return x;
  }
  throw new Error(`EXP03: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;
const talkAt = (t: number) => envAt(env, t);

export const EXP03_DURATION = Math.ceil(stim.total * FPS);
const END = stim.total;
const S0 = stim.at;
const S1 = stim.at + stim.dur;
const T = {
  hp: at('headphones'),
  listen: at('listen'),
  c3: at('three'),
  c2: at('two'),
  c1: at('one'),
  vote: at('so') - 0.05,
  left: at('left'),
  right: at('right'),
  twist: at('plot'),
  grid: at('both', 2),
  both: at('both', 3),
  brain: at('brain') - 0.2,
  hand: at('scientists'),
  cta: at('comment'),
  swapTxt: at('now'),
  swap: at('swap'),
  again: at('watch'),
  moved: at('did'),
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

const ARROW = 'M 0 -90 L 78 0 L 30 0 L 30 80 L -30 80 L -30 0 L -78 0 Z';

/** "YOUR LEFT EAR" style tag with a little arrow pointing at the cup */
const EarTag: React.FC<{x: number; y: number; s: number; side: -1 | 1; text: string; color: string}> = ({x, y, s, side, text, color}) =>
  s > 0.001 ? (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: clamp(s * 2), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
      <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: C.ink, background: color, padding: '9px 18px', borderRadius: 999, border: '4px solid #120C33', whiteSpace: 'nowrap'}}>{text}</div>
      <svg width={60} height={60} viewBox="-100 -100 200 200" style={{transform: `rotate(${side > 0 ? 210 : 150}deg)`}}>
        <path d={ARROW} fill={color} stroke="#120C33" strokeWidth={16} />
      </svg>
    </div>
  ) : null;

/* A — headphones on, countdown, the test, then LEFT or RIGHT? */
const ShotTest: React.FC<{t: number}> = ({t}) => {
  const b = T.twist - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.25);
  if (!st) return null;
  const phones = ease.out(prog(t, T.hp + 0.05, T.hp + 0.45));
  const listen = ease.inOut(prog(t, S0 - 0.5, S0 - 0.1)) * (1 - ease.inOut(prog(t, S1 + 0.05, S1 + 0.4)));
  const playing = t >= S0 && t < S1 ? 1 : 0;
  // both cups pulse together on every tone switch: no hint about which side is "high"
  const beat = playing ? 0.55 + 0.45 * (1 - ((t - S0) % stim.tone) / stim.tone) : 0;
  const vote = springAt(t, T.vote, {damping: 10, stiffness: 200});
  const tags = win(t, T.listen + 0.25, T.vote + 0.1);
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1720,
    scale: 1.1,
    lookX: 0,
    lookY: t < T.hp + 0.4 ? -0.5 : mix(0, -0.3, listen),
    lid: listen * 0.85,
    browL: mix(0.6, 0.9, listen),
    browR: mix(0.6, 0.9, listen),
    smile: mix(0.55, 0.1, listen),
    mouthW: mix(1, 0.6, listen),
    smirk: vote * 0.45,
    handL: t < T.listen ? [-205, -40] : [-212, 118],
    handR: t < T.listen ? [205, -40] : [212, 118],
    antennaGlow: 0.6 + playing * 0.4 * beat,
    talk: talkAt(t) * 0.9,
    blush: 0.35,
    hop: t > T.vote ? Math.max(0, Math.sin((t - T.vote) * 8)) * 16 * (1 - prog(t, T.vote, T.vote + 0.8)) : 0,
  };
  const count = [
    {at: T.c3, n: '3'},
    {at: T.c2, n: '2'},
    {at: T.c1, n: '1'},
  ];
  return (
    <Stage style={st} camera={cam(kf(t, [[0, 1.0], [S0 - 0.2, 1.03, ease.inOut], [S1, 1.07, ease.linear], [b, 1.0, ease.out]]), 540, 1100, 540, 1100)}>
      <Svg>
        <Pip id="a" t={t} pose={pose} holding={<Headphones on={phones} cupGlow={[beat, beat]} sides />} />
      </Svg>
      <BigText x={540} y={560} s={win(t, T.hp + 0.15, T.listen)} text={'HEADPHONES\nON'} color={C.cyan} size={124} />
      <BigText x={540} y={560} s={win(t, T.listen, S0 - 0.25)} text={'LISTEN FOR THE\nHIGH BEEP'} color={C.yellow} size={100} />
      {count.map((c, i) => {
        const s = springAt(t, c.at, {damping: 9, stiffness: 260}) * (1 - ease.in(prog(t, (count[i + 1]?.at ?? S0 - 0.05) - 0.12, count[i + 1]?.at ?? S0 - 0.05)));
        return <BigText key={c.n} x={540} y={830} s={s} text={c.n} color="#fff" size={220} rot={0} />;
      })}
      <EarTag x={180} y={1190} s={tags * (1 - vote)} side={-1} text="YOUR LEFT EAR" color={C.cyan} />
      <EarTag x={900} y={1190} s={tags * (1 - vote)} side={1} text="YOUR RIGHT EAR" color={C.pink} />
      {listen > 0.01 && (
        <div style={{position: 'absolute', left: 540, top: 650, width: 900, transform: `translate(-50%, -50%) scale(${0.9 + listen * 0.1})`, opacity: listen, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 104, color: '#fff', WebkitTextStroke: '15px #120C33', paintOrder: 'stroke fill', lineHeight: 1}}>LISTEN…</div>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 34, letterSpacing: 5, color: C.yellow, marginTop: 18}}>WHERE IS THE HIGH BEEP?</div>
          <div style={{width: 520, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.15)', marginTop: 26}}>
            <div style={{width: `${clamp((t - S0) / (S1 - S0)) * 100}%`, height: 18, borderRadius: 9, background: C.lime}} />
          </div>
        </div>
      )}
      <BigText x={540} y={500} s={vote} text="WHICH EAR?" color={C.yellow} size={112} />
      {vote > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 810, transform: `translate(-50%, -50%) scale(${vote})`, opacity: clamp(vote * 2), display: 'flex', gap: 40}}>
          {[
            {label: 'LEFT', color: C.cyan, rot: -90, at: T.left},
            {label: 'RIGHT', color: C.pink, rot: 90, at: T.right},
          ].map((o, i) => (
            <div key={o.label} style={{width: 380, height: 380, borderRadius: 60, background: o.color, border: '10px solid #120C33', boxShadow: `0 20px 70px ${o.color}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `rotate(${i ? 3 : -3}deg) translateY(${Math.sin(t * 5 + i * 2) * 8}px) scale(${1 + 0.12 * (t >= o.at ? 1 - ease.out(prog(t, o.at, o.at + 0.4)) : 0)})`}}>
              <svg width={170} height={170} viewBox="-100 -100 200 200" style={{transform: `rotate(${o.rot}deg)`}}>
                <path d={ARROW} fill="#120C33" />
              </svg>
              <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: '#120C33', lineHeight: 1}}>{o.label}</div>
            </div>
          ))}
        </div>
      )}
    </Stage>
  );
};

/* B — plot twist: both ears got both beeps the whole time */
const ShotTwist: React.FC<{t: number}> = ({t}) => {
  const a = T.twist - 0.1;
  const b = T.brain - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const grid = springAt(t, T.grid, {damping: 12, stiffness: 170});
  const both = springAt(t, T.both, {damping: 9, stiffness: 220});
  const head = (t - T.grid - 0.3) / stim.tone; // playhead, in cells
  const CELLS = 10;
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.8,
    lookX: 0,
    lookY: -0.45,
    browL: 1,
    browR: 1,
    mouthOpen: both > 0.5 ? 0.45 : 0.15,
    smile: 0.3,
    handL: [-235, -70],
    handR: [235, -70],
    antennaGlow: 1,
    talk: talkAt(t) * 0.9,
    blush: 0.45,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.05, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="b" t={t} pose={pose} holding={<Headphones on={1} sides />} />
      </Svg>
      <BigText x={540} y={520} s={springAt(t, T.twist, {damping: 10, stiffness: 220})} text="PLOT TWIST:" color={C.yellow} size={104} />
      {grid > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 820, transform: `translate(-50%, -50%) scale(${grid})`, opacity: clamp(grid * 2), padding: '24px 28px', borderRadius: 32, background: 'rgba(12,8,40,0.82)', border: '3px solid rgba(255,255,255,0.18)'}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: 'rgba(255,255,255,0.7)', marginBottom: 14}}>WHAT EACH EAR ACTUALLY GOT</div>
          {[
            {label: 'LEFT', color: C.cyan, first: 'LO'},
            {label: 'RIGHT', color: C.pink, first: 'HI'},
          ].map((row) => (
            <div key={row.label} style={{display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10}}>
              <div style={{width: 104, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 28, color: row.color}}>{row.label}</div>
              {Array.from({length: CELLS}, (_, k) => {
                const hi = (k % 2 === 0) === (row.first === 'HI');
                const lit = head >= k && head < k + 1;
                return (
                  <div key={k} style={{width: 54, height: 66, borderRadius: 13, background: hi ? C.yellow : '#5B4BD6', display: 'grid', placeItems: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 25, color: hi ? C.ink : '#fff', transform: `scale(${lit ? 1.15 : 1})`, boxShadow: lit ? '0 0 0 5px #fff' : 'none'}}>
                    {hi ? 'HI' : 'LO'}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      <BigText x={540} y={1120} s={both} text={'BOTH EARS GOT\nBOTH BEEPS!'} color="#fff" size={84} rot={-2} />
    </Stage>
  );
};

/* C — your brain picked a side ... linked to your writing hand? */
const ShotBrain: React.FC<{t: number}> = ({t}) => {
  const a = T.brain - 0.1;
  const b = T.cta - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const hand = springAt(t, T.hand, {damping: 10, stiffness: 200});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.8,
    lookX: hand > 0.5 ? Math.sin(t * 3) * 0.6 : 0,
    lookY: -0.4,
    browL: 0.8,
    browR: 0.5,
    smirk: 0.4,
    smile: 0.5,
    handL: [-212, 118],
    handR: t > T.hand ? [205, -150] : [212, 118],
    antennaGlow: 1,
    talk: talkAt(t) * 0.9,
    blush: 0.4,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="c" t={t} pose={pose} holding={<Headphones on={1} sides />} />
      </Svg>
      <BigText x={540} y={560} s={springAt(t, T.brain, {damping: 10, stiffness: 220})} text={'YOUR BRAIN\nPICKED A SIDE'} color={C.lime} size={104} />
      {hand > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 950, width: 900, transform: `translate(-50%, -50%) scale(${hand})`, opacity: clamp(hand * 2), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <div style={{fontSize: 150, lineHeight: 1, fontFamily: '"Noto Color Emoji"', transform: `rotate(${Math.sin(t * 6) * 8}deg)`}}>✍️</div>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 50, lineHeight: 1.15, color: '#fff', textAlign: 'center', background: 'rgba(12,8,40,0.8)', border: '3px solid rgba(255,255,255,0.2)', borderRadius: 30, padding: '20px 34px'}}>
            and scientists linked it to
            <br />
            <span style={{color: C.yellow}}>YOUR WRITING HAND</span>
          </div>
        </div>
      )}
    </Stage>
  );
};

/* D — comment LEFT or RIGHT + your writing hand */
const ANSWERS = [
  ['RIGHT', 'righty'],
  ['LEFT', 'righty'],
  ['RIGHT', 'lefty'],
  ['LEFT', 'lefty'],
];
const ShotCTA: React.FC<{t: number}> = ({t}) => {
  const a = T.cta - 0.1;
  const b = T.swapTxt - 0.1;
  const st = shotStyle(t, a, b, 0.25, 0.22);
  if (!st) return null;
  const card = springAt(t, T.cta + 0.2, {damping: 11, stiffness: 200});
  const [ear, hand] = ANSWERS[Math.max(0, Math.floor((t - T.cta - 0.6) / 0.45)) % ANSWERS.length];
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.8,
    lookX: 0,
    lookY: -0.4,
    browL: 0.75,
    browR: 0.75,
    smirk: 0.35,
    smile: 0.75,
    handL: [-212, 118],
    handR: [235, -90],
    antennaGlow: 1,
    talk: talkAt(t) * 0.9,
    blush: 0.45,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="d" t={t} pose={pose} holding={<Headphones on={1} sides />} />
      </Svg>
      <BigText x={540} y={520} s={springAt(t, T.cta, {damping: 11})} text="COMMENT" color="#fff" size={104} rot={-2} />
      {card > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 820, width: 880, transform: `translate(-50%, -50%) scale(${card})`, opacity: clamp(card * 2)}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.ink, background: C.yellow, display: 'inline-block', padding: '8px 22px 9px', borderRadius: 999, marginLeft: 26, marginBottom: -8, position: 'relative', zIndex: 1}}>WHICH EAR + YOUR WRITING HAND</div>
          <div style={{background: '#fff', borderRadius: 44, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 30, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
            <div style={{width: 110, height: 110, flex: '0 0 110px', borderRadius: 999, background: 'linear-gradient(135deg, #FF4F8B, #8C7DFF)', color: '#fff', fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 56, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Y</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 20, whiteSpace: 'nowrap'}}>
              <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 116, lineHeight: 1, color: ear === 'LEFT' ? '#1A9BB0' : '#E0336F'}}>{ear}</span>
              <span style={{fontFamily: `${FONT_DISPLAY}, "Noto Color Emoji"`, fontWeight: 600, fontSize: 60, color: '#3B3570'}}>{hand} ✍️</span>
            </div>
          </div>
        </div>
      )}
    </Stage>
  );
};

/* E — now swap your headphones round and watch again. Did it move? */
const ShotSwap: React.FC<{t: number}> = ({t}) => {
  const a = T.swapTxt - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const swap = ease.inOut(prog(t, T.swap, T.swap + 0.85));
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1800,
    scale: 0.98,
    lookX: 0,
    lookY: swap > 0 && swap < 1 ? -0.8 : -0.2,
    browL: 0.8,
    browR: 0.8,
    smirk: t > T.moved ? 0.45 : 0.2,
    smile: 0.6,
    handL: swap > 0 && swap < 1 ? [-200, -260] : [-212, 118],
    handR: swap > 0 && swap < 1 ? [200, -260] : [212, 118],
    antennaGlow: 1,
    talk: talkAt(t) * 0.9,
    blush: 0.4,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [END, 1.05, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="e" t={t} pose={pose} holding={<Headphones on={1} sides swap={swap} />} />
      </Svg>
      <BigText x={540} y={540} s={springAt(t, T.swapTxt, {damping: 10, stiffness: 220})} text={'NOW SWAP YOUR\nHEADPHONES'} color={C.yellow} size={98} />
      <BigText x={540} y={760} s={springAt(t, T.again, {damping: 10, stiffness: 220})} text="& WATCH AGAIN" color="#fff" size={84} rot={2} />
      <Stamp x={540} y={980} t={t} at={T.moved} text="DID IT MOVE?" color={C.lime} size={84} tint="rgba(141,255,106,0.10)" />
    </Stage>
  );
};

/* sound effects stay out of the listening window, and so does the music */
const CUES: Cue[] = [
  [T.hp + 0.35, 'pop', 0.35],
  [T.listen, 'pop-high', 0.3],
  [T.c3, 'tick', 0.2],
  [T.c2, 'tick', 0.2],
  [T.c1, 'tock', 0.2],
  [T.vote, 'ding', 0.35],
  [T.twist - 0.1, 'whoosh', 0.3],
  [T.grid, 'blips', 0.25],
  [T.both, 'boing', 0.35],
  [T.brain - 0.1, 'whoosh', 0.25],
  [T.hand, 'pop-high', 0.3],
  [T.cta, 'pop', 0.35],
  [T.swapTxt - 0.1, 'whoosh', 0.25],
  [T.swap, 'servo', 0.3],
  [T.swap + 0.8, 'pop', 0.35],
  [T.moved, 'thud', 0.4],
];
const musicMul = (t: number) => (t < S0 ? 1 - prog(t, T.c3 - 0.2, S0 - 0.3) : t < S1 ? 0 : prog(t, S1 + 0.15, S1 + 0.9));

/** coverAt: render a single clean frame at that second (no audio) for the cover image. */
export const Experiment03: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const listening = clamp(Math.min((t - S0 + 0.5) / 0.4, (S1 + 0.4 - t) / 0.4));
  return (
    <AbsoluteFill style={{background: C.bg0}}>
      <Background t={t} hue={listening * -40} glow={1 - listening * 0.4} />
      <ShotTest t={t} />
      <ShotTwist t={t} />
      <ShotBrain t={t} />
      <ShotCTA t={t} />
      <ShotSwap t={t} />
      <TitleChip t={t} episode="EXPERIMENT #03" line1="WHICH EAR HAS" line2="THE HIGH BEEP?" />
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/exp03/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} layers={[{src: 'episodes/exp03/stim.wav', volume: () => 1}]} />}
    </AbsoluteFill>
  );
};
