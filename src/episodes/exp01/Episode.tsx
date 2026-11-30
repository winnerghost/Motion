import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import loopsData from '../../../public/episodes/exp01/loops.json';
import timing from '../../../public/episodes/exp01/timing.json';
import {Pip, PipPose} from '../../character/Pip';
import {Background, Grain} from '../../components/Background';
import {Counter, Headphones, NoteStaff, WaveCard} from '../../components/Experiment';
import {Captions, TitleChip} from '../../components/Hud';
import {Pill, Stamp} from '../../components/Props';
import {clamp, ease, FPS, kf, mix, prog, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * EXPERIMENT #01 — the speech-to-song illusion (Deutsch, 1995/2011).
 * One exact recording of a spoken phrase is repeated eight times. For most listeners, somewhere
 * along the way the speech starts to sound sung: repetition shifts attention from the words to the
 * pitch contour. The audio is assembled by scripts/assemble_exp01.py from a single take, so every
 * repetition is sample-identical. Viewers comment the number at which it turned into a song.
 */

const words = timing.words;
const chunks = timing.chunks;
const env = timing.env;
const {loops: LOOPS, final: FINAL, phraseDur: PD, notes: NOTES, wave: WAVE} = loopsData;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const word = (w: string, nth = 1) => {
  let n = 0;
  for (const x of words) {
    if (norm(x.text) === norm(w) && ++n === nth) return x;
  }
  throw new Error(`EXP01: word "${w}" #${nth} not in timing`);
};
const at = (w: string, nth = 1) => word(w, nth).start;

export const EXP01_DURATION = Math.ceil((timing.duration + 0.6) * FPS);
const END = EXP01_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  head: at('headphones'),
  eight: at('eight'),
  same: at('same'),
  nothing: at('nothing'),
  count: at('count'),
  song: at('song'),
  heard: at('heard'),
  didnt: at("didn't"),
  brain: at('brain'),
  notes: at('notes'),
  and: at('and'),
  never: at('never'),
  unhear: at('unhear'),
};
const L0 = LOOPS[0];
const LOOP_END = LOOPS[LOOPS.length - 1] + PD + 0.35;

/** index of the repetition playing (or last played) at t, -1 before the first */
const repAt = (t: number) => {
  let k = -1;
  LOOPS.forEach((l, i) => {
    if (t >= l - 0.02) k = i;
  });
  return k;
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

/** spring in at a, ease out over [b - 0.2, b] */
const win = (t: number, a: number, b: number) => springAt(t, a, {damping: 11, stiffness: 220}) * (1 - ease.in(prog(t, b - 0.2, b)));

/* A — the setup: headphones on, one sentence, eight times, count the moment it becomes a song */
const ShotIntro: React.FC<{t: number}> = ({t}) => {
  const b = L0 - 0.1;
  const st = shotStyle(t, -1, b, 0.01, 0.3);
  if (!st) return null;
  const phones = ease.out(prog(t, A.head + 0.05, A.head + 0.5));
  const settle = springAt(t, A.head + 0.45, {damping: 7, stiffness: 260});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1720,
    scale: 1.0,
    squash: 1 - (1 - settle) * 0.08 * clamp((t - A.head - 0.4) * 10),
    lookX: 0,
    lookY: t < A.head + 0.5 ? -0.5 : 0,
    browL: 0.6,
    browR: 0.6,
    smirk: t > A.count ? 0.4 : 0.15,
    smile: 0.5,
    talk: talkAt(t) * 0.9,
    handL: t < A.eight ? [-205, -40] : [-212, 118],
    handR: t < A.eight ? [205, -40] : t < A.count ? [230, -60] : [212, 118],
    antennaGlow: 0.7,
    blush: 0.35,
  };
  const eight = springAt(t, A.eight - 0.08, {damping: 10, stiffness: 220});
  return (
    <Stage style={st} camera={cam(kf(t, [[0, 1.0], [b, 1.05, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="a" t={t} pose={pose} holding={<Headphones on={phones} glow={t > A.count ? 0.6 : 0} />} />
      </Svg>
      <BigText x={540} y={600} s={win(t, A.head + 0.1, A.eight - 0.3)} text={'HEADPHONES\nON'} color={C.cyan} size={120} />
      {eight > 0.001 && t < A.same - 0.1 && (
        <div style={{position: 'absolute', left: 540, top: 610, transform: `translate(-50%, -50%) scale(${eight * (1 - ease.in(prog(t, A.same - 0.3, A.same - 0.1)))})`, display: 'flex', alignItems: 'center', gap: 26}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 56, color: '#fff', background: 'rgba(12,8,40,0.8)', border: '3px solid rgba(255,255,255,0.2)', borderRadius: 26, padding: '16px 30px', whiteSpace: 'nowrap'}}>1 SENTENCE</div>
          <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, color: C.yellow, WebkitTextStroke: '22px #120C33', paintOrder: 'stroke fill', lineHeight: 1}}>×8</div>
        </div>
      )}
      <BigText x={540} y={560} s={win(t, A.same - 0.05, A.count - 0.15)} text="SAME RECORDING" color={C.lime} size={96} rot={-2} />
      <BigText x={540} y={700} s={win(t, A.nothing - 0.05, A.count - 0.15)} text="NOTHING CHANGES" color="#fff" size={78} rot={2} />
      <BigText x={540} y={620} s={win(t, A.count - 0.05, b)} text={'WHEN DOES IT\nBECOME A SONG?'} color={C.yellow} size={96} />
    </Stage>
  );
};

/* B — the experiment: the same clip, eight times */
const ShotLoops: React.FC<{t: number}> = ({t}) => {
  const a = L0 - 0.15;
  const b = A.heard - 0.1;
  const st = shotStyle(t, a, b, 0.3, 0.25);
  if (!st) return null;
  const k = Math.max(0, repAt(t));
  const L = LOOPS[k];
  const p = clamp((t - L) / PD);
  const pop = 1 - ease.out(prog(t, L - 0.02, L + 0.3));
  // the "music" creeps in from the 4th repetition on
  const musical = clamp((k - 2.5 + p) / 5);
  const appear = springAt(t, a, {damping: 12});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    lookX: 0,
    lookY: -0.35,
    browL: 0.4 + musical * 0.4,
    browR: 0.4 + musical * 0.4,
    smile: 0.35 + musical * 0.3,
    lid: 0.15 * (1 - musical),
    talk: talkAt(t) * 0.95,
    handL: [-200, -60],
    handR: [200, -60],
    tilt: Math.sin(t * Math.PI * 1.6) * 5 * musical,
    antennaGlow: 0.5 + musical * 0.5,
    blush: 0.3 + musical * 0.3,
  };
  const hp = 0.5 + 0.5 * talkAt(t);
  return (
    <Stage style={st} camera={cam(mix(1.0, 1.04, clamp((t - a) / (b - a))), 540, 960)}>
      <Svg>
        <Pip id="b" t={t} pose={pose} holding={<Headphones on={1} glow={hp * (0.3 + musical * 0.7)} />} />
      </Svg>
      <Counter x={540} y={560} n={k + 1} of={LOOPS.length} pop={pop} s={appear} />
      <div style={{position: 'absolute', left: 540, top: 680, transform: 'translate(-50%, -50%)', opacity: clamp(appear * 2), fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap'}}>
        SONG YET? KEEP COUNTING
      </div>
      <WaveCard x={540} y={890} s={appear} wave={WAVE} p={t >= L - 0.02 ? p : -1} label={`PLAY ${k + 1}`} staff={musical} />
      {/* notes float off the waveform on each syllable once the "song" starts to appear */}
      <Svg>
        {LOOPS.map((l, li) =>
          NOTES.map((n, ni) => {
            const s0 = l + n.at;
            const q = (t - s0) / 1.6;
            const amt = clamp((li - 2.5) / 4);
            if (q < 0 || q > 1 || amt <= 0) return null;
            const x = 540 - 430 + ((n.at + (n.end - n.at) / 2) / PD) * 860;
            const rise = ease.out(q);
            return (
              <text key={`${li}-${ni}`} x={x + Math.sin(q * 6 + ni) * 18} y={800 - rise * 210} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={64 + amt * 22} fill={[C.yellow, C.cyan, C.pink, C.lime, C.orange][ni % 5]} stroke="#120C33" strokeWidth={10} paintOrder="stroke" opacity={amt * (1 - q)}>
                {ni % 2 ? '♫' : '♪'}
              </text>
            );
          }),
        )}
      </Svg>
    </Stage>
  );
};

/* C — the reveal: nothing changed; the notes were in my voice all along */
const ShotReveal: React.FC<{t: number}> = ({t}) => {
  const a = A.heard - 0.1;
  const st = shotStyle(t, a, END + 1, 0.25, 0.01);
  if (!st) return null;
  const glee = springAt(t, A.heard - 0.05, {damping: 8, stiffness: 200});
  const sing = t >= FINAL - 0.05;
  const smug = ease.inOut(prog(t, A.and - 0.1, A.and + 0.3));
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1915,
    scale: 0.78,
    hop: t < A.didnt ? Math.max(0, Math.sin((t - A.heard) * 9)) * 30 * glee : 0,
    lookX: 0,
    lookY: sing ? -0.2 : 0,
    happyEyes: t < A.didnt ? glee : sing ? 0.7 : 0,
    browL: 0.7,
    browR: mix(0.7, 0.95, smug),
    smirk: smug * 0.5,
    smile: 0.7,
    talk: talkAt(t) * 0.95,
    lid: smug * 0.25 * (sing ? 0 : 1),
    handL: sing ? [-230, -110] : [-212, 118],
    handR: sing ? [230, -110] : t > A.didnt && t < A.brain ? [235, -40] : [212, 118],
    tilt: sing ? Math.sin(t * Math.PI * 2) * 6 : 0,
    antennaGlow: 1,
    blush: 0.5,
  };
  // "I didn't change a thing": all eight plays, identical
  const stack = win(t, A.didnt - 0.05, A.notes - 0.05);
  const staff = springAt(t, A.notes - 0.1, {damping: 12, stiffness: 160});
  const shown = Math.floor(clamp((t - A.notes) / 0.9) * NOTES.length + (t > A.notes ? 1 : 0));
  let lit = -1;
  if (sing) {
    NOTES.forEach((n, i) => {
      if (t >= FINAL + n.at - 0.04 && t < FINAL + n.end + 0.2) lit = i;
    });
  }
  const cta = springAt(t, FINAL + 0.2, {damping: 10, stiffness: 200});
  const max = Math.max(...WAVE);
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [END, 1.04, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="c" t={t} pose={pose} holding={<Headphones on={1} glow={sing ? 1 : 0.4} />} />
        {sing &&
          [0, 1, 2, 3].map((k) => {
            const q = (((t - FINAL) * 0.8 + k / 4) % 1 + 1) % 1;
            const side = k % 2 ? 1 : -1;
            return (
              <text key={k} x={540 + side * (170 + q * 120)} y={1560 - q * 240} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={72} fill={k % 2 ? C.cyan : C.yellow} stroke="#120C33" strokeWidth={10} paintOrder="stroke" opacity={1 - q}>
                {k % 2 ? '♫' : '♪'}
              </text>
            );
          })}
      </Svg>
      <BigText x={540} y={620} s={win(t, A.heard - 0.05, A.didnt - 0.1)} text={'HEARD ME\nSINGING?'} color={C.yellow} size={118} />
      {stack > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 830, transform: `translate(-50%, -50%) scale(${stack})`, opacity: clamp(stack * 2), padding: '22px 30px', borderRadius: 30, background: 'rgba(12,8,40,0.8)', border: '3px solid rgba(255,255,255,0.16)'}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: C.lime, marginBottom: 12}}>ALL 8 PLAYS: IDENTICAL</div>
          {LOOPS.map((_, r) => {
            const on = springAt(t, A.didnt + r * 0.07, {damping: 14});
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', gap: 16, height: 46, opacity: clamp(on * 2), transform: `translateX(${(1 - on) * 40}px)`}}>
                <div style={{width: 34, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.6)'}}>{r + 1}</div>
                <svg width={640} height={40}>
                  {WAVE.map((v, i) => {
                    const bh = Math.max(3, (v / max) * 36);
                    return <rect key={i} x={i * (640 / WAVE.length)} y={(40 - bh) / 2} width={640 / WAVE.length - 2} height={bh} rx={2} fill={C.yellow} />;
                  })}
                </svg>
                <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 32, color: C.lime}}>✓</div>
              </div>
            );
          })}
        </div>
      )}
      {t > A.notes - 0.2 && <NoteStaff x={540} y={830} s={staff} notes={NOTES} shown={shown} lit={lit} t={t} />}
      {t < FINAL - 0.05 && <Stamp x={540} y={1135} t={t} at={A.unhear} text="CAN'T UN-HEAR IT" color={C.pink} size={78} tint="rgba(255,79,139,0.10)" />}
      <Pill x={540} y={1210} s={cta} text="COMMENT YOUR NUMBER: 1–8" bg={C.yellow} size={46} />
    </Stage>
  );
};

/* sound effects stay out of the listening sections, and so does the music bed */
const CUES: Cue[] = [
  [A.head + 0.4, 'pop', 0.35],
  [A.eight - 0.05, 'pop-high', 0.3],
  [A.same - 0.05, 'tick', 0.25],
  [A.nothing - 0.05, 'tock', 0.25],
  [A.count - 0.05, 'riser', 0.2],
  [A.heard - 0.1, 'ding', 0.35],
  [A.didnt - 0.05, 'whoosh', 0.25],
  [A.notes - 0.1, 'pop-high', 0.3],
  [A.unhear, 'thud', 0.35],
];
const musicMul = (t: number) => {
  if (t < L0) return 1 - prog(t, L0 - 1.2, L0 - 0.2);
  if (t < A.heard) return 0;
  if (t < FINAL) return prog(t, A.heard - 0.2, A.heard + 0.6) * (1 - prog(t, FINAL - 1.0, FINAL - 0.1));
  return 0;
};

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const Experiment01: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const k = repAt(t);
  const warm = t < L0 ? 0 : t < A.heard ? clamp((k + clamp((t - LOOPS[Math.max(0, k)]) / PD) - 2.5) / 5) : 1;
  const listening = t > L0 - 0.1 && t < A.heard - 0.1;
  return (
    <AbsoluteFill style={{background: C.bg0}}>
      <Background t={t} hue={warm * 55} glow={1 + warm * 0.6} glowY={900} />
      <ShotIntro t={t} />
      <ShotLoops t={t} />
      <ShotReveal t={t} />
      <TitleChip t={t} episode="EXPERIMENT #01" line1="WHEN DOES IT" line2="BECOME A SONG?" />
      {coverAt === undefined && (
        <Captions
          t={t}
          words={words}
          chunks={chunks}
          y={t < L0 - 0.1 ? 1040 : listening ? 1095 : 1330}
          hidden={(tt) => tt > FINAL - 0.1}
          emphasis={['headphones', 'eight', 'same', 'nothing', 'song', 'singing', 'notes', 'never']}
        />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && <SoundDesign vo="episodes/exp01/vo.wav" env={env} end={END} cues={CUES} musicMul={musicMul} />}
    </AbsoluteFill>
  );
};
