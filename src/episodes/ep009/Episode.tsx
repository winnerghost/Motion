import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from '../../../public/episodes/ep009/timing.json';
import {Pip, PipPose} from '../../character/Pip';
import {Background, Grain} from '../../components/Background';
import {Banana, Geiger, Trefoil} from '../../components/Banana';
import {Captions, TitleChip} from '../../components/Hud';
import {BrazilNut, NutBag, NutPod, NutTree, Skeleton} from '../../components/Nuts';
import {CommentCard, Pill, Stamp} from '../../components/Props';
import {clamp, ease, FPS, kf, mix, prog, shake, springAt} from '../../lib/anim';
import {cam, Cue, envAt, shotStyle, SoundDesign, Stage, Svg} from '../../lib/shots';
import {C, FONT_DISPLAY, FONT_HEAD} from '../../lib/theme';

/**
 * FACT #007 — What's more radioactive than a banana? (reply to @LaycaSeLvano-r6q)
 * - Brazil nut trees (Bertholletia excelsa) have extensive root systems and take up barium and
 *   radium from the soil; the nuts can hold ~1,000x more radium than most foods (ORAU).
 * - Radium behaves like calcium in the body and is deposited in bone (unlike potassium, which the
 *   body keeps in balance).
 * - A handful is still a tiny dose. One nut has ~70-90 µg selenium vs a daily need of 55 µg
 *   (NIH ODS); eating lots of them regularly risks selenium excess long before radiation matters.
 */

export const COMMENT = {user: 'LaycaSeLvano-r6q', text: 'Come on dude, A lot of people know that bananas are a bit radioactive'};

const words = timing.words;
const chunks = timing.chunks;
const env = timing.env;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const at = (w: string, nth = 1) => {
  let n = 0;
  for (const x of words) {
    if (norm(x.text) === norm(w) && ++n === nth) return x.start;
  }
  throw new Error(`EP009: word "${w}" #${nth} not in timing`);
};

export const EP009_DURATION = Math.ceil((timing.duration + 0.6) * FPS);
const END = EP009_DURATION / FPS;
const talkAt = (t: number) => envAt(env, t);

const A = {
  okay: at('okay'),
  smarty: at('smarty'),
  more: at('more'),
  banana: at('banana'),
  brazil1: at('brazil'),
  brazil2: at('brazil', 2),
  roots: at('roots'),
  minerals: at('minerals'),
  radium1: at('radium'),
  yes: at('yes'),
  radium2: at('radium', 2),
  thousand: at('thousand'),
  and: at('and'),
  calcium: at('calcium'),
  tucks: at('tucks'),
  bones: at('bones'),
  should: at('should'),
  nope: at('nope'),
  handful: at('handful'),
  tiny: at('tiny'),
  but: at('but'),
  twist: at('twist'),
  one: at('one'),
  selenium: at('selenium'),
  day: at('day'),
  so2: at('so', 2),
  danger: at('danger'),
  radiation: at('radiation'),
  bag: at('bag'),
};

const BigText: React.FC<{x: number; y: number; s: number; text: string; color?: string; size?: number; rot?: number}> = ({x, y, s, text, color = C.yellow, size = 110, rot = -3}) =>
  s > 0.001 ? (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: size, color, WebkitTextStroke: `${Math.round(size * 0.15)}px #120C33`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', lineHeight: 1}}>
      {text}
    </div>
  ) : null;

const smallPip = (t: number, extra: Partial<PipPose> = {}): Partial<PipPose> => ({
  x: 890,
  y: 1810,
  scale: 0.5,
  lookX: -0.6,
  lookY: -0.6,
  browL: 0.6,
  browR: 0.6,
  smile: 0.4,
  talk: talkAt(t) * 0.9,
  handL: [-250, -90],
  handR: [212, 118],
  antennaGlow: 0.8,
  blush: 0.3,
  ...extra,
});

/* A — the comment, then: what's MORE radioactive than a banana? */
const ShotComment: React.FC<{t: number}> = ({t}) => {
  const b = A.brazil1 - 0.05;
  const st = shotStyle(t, -1, b, 0.01, 0.15);
  if (!st) return null;
  const card = springAt(t, 0.05, {damping: 13});
  const up = ease.inOut(prog(t, A.more - 0.3, A.more + 0.25));
  const smug = ease.out(prog(t, A.okay - 0.1, A.smarty + 0.2));
  const vs = springAt(t, A.more, {damping: 10});
  const ban = springAt(t, A.banana - 0.15, {damping: 10});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1560,
    scale: mix(1.0, 0.82, up),
    lookX: mix(0, 0, smug),
    lookY: mix(-0.6, 0, smug),
    lid: smug * 0.35,
    browL: mix(0.3, 0.9, smug),
    browR: mix(0.3, 0.1, smug),
    smirk: smug * 0.6,
    smile: mix(0.2, 0.45, smug),
    talk: talkAt(t) * 0.9,
    handL: [-212, 118],
    handR: smug > 0.5 ? [90, 40] : [212, 118],
    antennaGlow: 0.8,
    blush: 0.3,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[0, 1.04], [b, 1.0, ease.linear]]), 540, 960)}>
      <Svg>
        <Pip id="a" t={t} pose={pose} />
        {ban > 0.001 && (
          <g>
            <Banana x={300} y={760} s={0.5 * ban} rot={-20} t={t} id="ab" />
            <Trefoil x={390} y={680} r={34} s={ban} />
          </g>
        )}
      </Svg>
      <CommentCard x={540} y={700} user={COMMENT.user} text={COMMENT.text} s={card * (1 - up)} rot={-2} />
      {vs > 0.001 && (
        <>
          <div style={{position: 'absolute', left: 300, top: 890, transform: `translate(-50%, -50%) scale(${ban})`, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: '#fff'}}>BANANA</div>
          <BigText x={540} y={740} s={vs} text="<" size={110} color="#fff" rot={0} />
          <BigText x={790} y={730} s={vs} text="?" size={230} color={C.lime} rot={8} />
          <div style={{position: 'absolute', left: 790, top: 890, transform: `translate(-50%, -50%) scale(${vs})`, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 34, letterSpacing: 3, color: C.lime}}>MORE RADIOACTIVE</div>
        </>
      )}
    </Stage>
  );
};

/* B — Brazil nuts! The Geiger counter goes wild */
const ShotReveal: React.FC<{t: number}> = ({t}) => {
  const a = A.brazil1 - 0.05;
  const b = A.brazil2 - 0.05;
  const st = shotStyle(t, a, b, 0.08, 0.15);
  if (!st) return null;
  const nut = springAt(t, a, {damping: 8, stiffness: 220});
  const sh = shake(t, a + 0.05, 16, 0.4);
  const g = springAt(t, a + 0.15, {damping: 11});
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.12], [a + 0.25, 1.0, ease.out]]), 540, 960, 540, 960, sh)}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(141,255,106,0.22), transparent 55%)'}} />
      <Svg>
        <BrazilNut x={540} y={770} s={2.1 * nut} rot={-12} glow={1} t={t} id="rb" />
        <Geiger x={270} y={1110} s={0.75 * g} t={t} level={0.3 + Math.sin(t * 7) * 0.03} rot={-5} probe={false} />
        <Geiger x={810} y={1110} s={0.75 * g} t={t} level={0.95} rot={5} probe={false} />
      </Svg>
      <BigText x={540} y={520} s={nut} text="BRAZIL NUTS!" size={118} color={C.lime} />
      {g > 0.001 && (
        <>
          <div style={{position: 'absolute', left: 270, top: 1225, transform: `translate(-50%, -50%) scale(${g})`, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#fff'}}>BANANA</div>
          <div style={{position: 'absolute', left: 810, top: 1225, transform: `translate(-50%, -50%) scale(${g})`, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: C.lime}}>BRAZIL NUT</div>
        </>
      )}
    </Stage>
  );
};

/* C — huge roots soak up radium from the soil */
const ShotTree: React.FC<{t: number}> = ({t}) => {
  const a = A.brazil2 - 0.05;
  const b = A.and - 0.05;
  const st = shotStyle(t, a, b, 0.2, 0.2);
  if (!st) return null;
  const tree = springAt(t, a, {damping: 14});
  const roots = ease.inOut(prog(t, A.roots - 0.2, A.minerals + 0.4));
  const radium = ease.out(prog(t, A.radium1 - 0.15, A.radium1 + 0.5));
  const ra = springAt(t, A.radium2 - 0.05, {damping: 8, stiffness: 230});
  const k = springAt(t, A.thousand - 0.1, {damping: 9, stiffness: 220});
  const sh = shake(t, A.radium2, 12, 0.3);
  const pod = springAt(t, A.yes - 0.1, {damping: 11});
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [A.radium1, 1.0], [A.yes, 1.03, ease.out], [b, 1.05, ease.linear]]), 540, 960, 540, 960, sh)}>
      <AbsoluteFill style={{transform: `translateY(${(1 - tree) * 120}px)`, opacity: clamp(tree * 2)}}>
        <Svg>
          <NutTree x={540} y={1240} s={0.86} t={t} roots={roots} radium={radium} />
        </Svg>
      </AbsoluteFill>
      <Svg>
        {pod > 0.001 && <NutPod x={850} y={760} s={0.62 * pod} open={1} glow={radium} t={t} />}
        {ra > 0.001 && <Trefoil x={210} y={760} r={70} s={ra} rot={t * 40} />}
        <Pip id="c" t={t} pose={smallPip(t, {x: 170, y: 1830, lookX: 0.6, lid: t > A.yes ? 0.45 : 0, smile: t > A.yes ? 0 : 0.4, browL: 0.1, browR: 0.1})} />
      </Svg>
      {roots > 0.05 && radium < 0.05 && (
        <div style={{position: 'absolute', left: 540, top: 1650, transform: 'translate(-50%, -50%)', fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: '#E8C9A0', opacity: roots}}>HUGE ROOTS</div>
      )}
      <BigText x={540} y={530} s={ra * (1 - k)} text="RADIUM." size={120} color={C.lime} />
      <BigText x={540} y={520} s={k} text="UP TO 1,000×" size={116} color={C.lime} />
      {k > 0.001 && <Pill x={540} y={625} text="MORE RADIUM THAN MOST FOODS" bg="#fff" s={k} size={34} rot={-1} />}
    </Stage>
  );
};

/* D — the body treats radium like calcium and stores it in bone */
const ShotBones: React.FC<{t: number}> = ({t}) => {
  const a = A.and - 0.05;
  const b = A.should - 0.05;
  const st = shotStyle(t, a, b, 0.2, 0.2);
  if (!st) return null;
  const body = springAt(t, a, {damping: 13});
  const pill = springAt(t, A.calcium - 0.05, {damping: 10});
  const ra = ease.out(prog(t, A.tucks - 0.1, A.bones + 0.5));
  const glow = ease.out(prog(t, A.bones - 0.2, A.bones + 0.4));
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [b, 1.05, ease.linear]]), 540, 1000)}>
      <Svg>
        <Skeleton x={540} y={1330} s={0.95 * body} t={t} glow={glow} ra={ra} />
      </Svg>
      {pill > 0.001 && (
        <div style={{position: 'absolute', left: 540, top: 500, transform: `translate(-50%, -50%) scale(${pill}) rotate(-2deg)`, display: 'flex', alignItems: 'center', gap: 22}}>
          {[
            ['Ra', C.lime, 'RADIUM'],
            ['Ca', '#ECE8E1', 'CALCIUM'],
          ].map(([sym, col, name], i) => (
            <React.Fragment key={sym}>
              {i === 1 && <span style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 90, color: '#fff', WebkitTextStroke: '12px #120C33', paintOrder: 'stroke fill'}}>≈</span>}
              <div style={{textAlign: 'center'}}>
                <div style={{width: 130, height: 130, borderRadius: '50%', background: col, border: '6px solid #120C33', display: 'grid', placeItems: 'center', fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 60, color: '#120C33'}}>{sym}</div>
                <div style={{marginTop: 10, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: '#fff'}}>{name}</div>
              </div>
            </React.Fragment>
          ))}
        </div>
      )}
      <Pill x={540} y={1250} text="STORED IN YOUR BONES" bg={C.lime} s={springAt(t, A.bones - 0.05, {damping: 9})} size={40} rot={-2} />
    </Stage>
  );
};

/* E — Should you panic? Nope. A handful is a tiny dose */
const HANDFUL: [number, number, number][] = [
  [-130, 20, -20],
  [-40, -30, 15],
  [60, 10, -8],
  [140, -20, 25],
  [10, 60, 5],
];
const ShotPanic: React.FC<{t: number}> = ({t}) => {
  const a = A.should - 0.05;
  const b = A.but - 0.05;
  const st = shotStyle(t, a, b, 0.2, 0.2);
  if (!st) return null;
  const nope = ease.out(prog(t, A.nope - 0.1, A.nope + 0.2));
  const nuts = springAt(t, A.handful - 0.1, {damping: 10});
  const tiny = springAt(t, A.tiny - 0.05, {damping: 9});
  const pose: Partial<PipPose> = {
    x: 540,
    y: 1480,
    scale: mix(1.1, 0.95, nope),
    lookX: mix(0.2, 0, nope),
    lookY: mix(0.25, -0.2, nope),
    lid: mix(0.25, 0.05, nope),
    browL: mix(0.7, 0.4, nope),
    browR: mix(0.7, 0.4, nope),
    browAngry: mix(-0.8, 0, nope),
    smile: mix(-0.3, 0.7, nope),
    mouthW: mix(0.7, 1, nope),
    talk: talkAt(t) * 0.9,
    handL: nope > 0.5 ? [-250, -60] : [-120, 30],
    handR: nope > 0.5 ? [250, -60] : [120, 30],
    antennaGlow: 0.7,
    blush: 0.35,
  };
  return (
    <Stage style={st} camera={cam(1, 540, 960)}>
      <Svg>
        <Pip id="e" t={t} pose={pose} />
        {nuts > 0.001 && HANDFUL.map(([dx, dy, r], i) => <BrazilNut key={i} x={540 + dx * 1.3} y={760 + dy} s={0.62 * clamp(nuts * 1.3 - i * 0.08)} rot={r} id={`h${i}`} />)}
      </Svg>
      {t < A.handful && <Stamp x={540} y={700} t={t} at={A.nope} text="NOPE" color={C.lime} size={150} tint="rgba(141,255,106,0.10)" />}
      <Pill x={540} y={530} text="A HANDFUL = TINY DOSE" bg={C.lime} s={tiny} size={44} rot={-2} />
    </Stage>
  );
};

/* F — the twist: one nut has more selenium than you need in a day */
const ShotSelenium: React.FC<{t: number}> = ({t}) => {
  const a = A.but - 0.05;
  const b = A.so2 - 0.05;
  const st = shotStyle(t, a, b, 0.2, 0.2);
  if (!st) return null;
  const twist = springAt(t, A.twist - 0.05, {damping: 8, stiffness: 240});
  const one = springAt(t, A.one - 0.1, {damping: 10});
  const chart = springAt(t, A.selenium - 0.1, {damping: 12});
  const fill = ease.out(prog(t, A.selenium + 0.1, A.day));
  const over = springAt(t, A.day - 0.05, {damping: 8, stiffness: 240});
  const W = 720;
  return (
    <Stage style={st} camera={cam(1, 540, 960)}>
      <Svg>
        <BrazilNut x={540} y={850} s={1.5 * one} rot={-8} id="sel" />
        <Pip id="f" t={t} pose={smallPip(t, {x: 180, y: 1830, lookX: 0.6, smirk: 0.5, handR: [250, -100]})} />
      </Svg>
      <BigText x={540} y={480} s={twist * (1 - chart)} text="TWIST!" size={130} color={C.yellow} />
      {chart > 0.001 && (
        <div style={{position: 'absolute', left: 180, top: 1040, width: W, opacity: clamp(chart * 2), transform: `translateY(${(1 - chart) * 30}px)`}}>
          <div style={{fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: C.cyan, marginBottom: 18}}>SELENIUM</div>
          <div style={{position: 'relative', height: 70, borderRadius: 35, background: 'rgba(255,255,255,0.1)'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.max(9, fill * 100)}%`, borderRadius: 35, background: fill > 0.66 ? C.orange : C.yellow}} />
            <div style={{position: 'absolute', left: '66%', top: -18, bottom: -18, width: 6, borderRadius: 3, background: '#fff'}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: '#fff'}}>
            <span>1 NUT ≈ 70–90 µg</span>
            <span style={{marginRight: '22%'}}>DAILY NEED 55 µg</span>
          </div>
        </div>
      )}
      <BigText x={540} y={480} s={over} text="MORE THAN A DAY'S WORTH" size={64} color={C.orange} />
    </Stage>
  );
};

/* G — the real danger: eating the whole bag */
const ShotBag: React.FC<{t: number}> = ({t}) => {
  const a = A.so2 - 0.05;
  const st = shotStyle(t, a, END + 1, 0.2, 0.01);
  if (!st) return null;
  const bag = springAt(t, a + 0.1, {damping: 11});
  const stop = ease.out(prog(t, A.bag - 0.25, A.bag + 0.1));
  const shakeHead = t > A.bag - 0.1 && t < A.bag + 0.8 ? Math.sin((t - A.bag) * 22) * 0.5 : 0;
  const pose: Partial<PipPose> = {
    x: 340,
    y: 1430,
    scale: 0.95,
    lookX: shakeHead || mix(0.5, 0, stop),
    lookY: 0,
    lid: mix(0.3, 0.1, stop),
    browL: mix(0.5, 0.95, stop),
    browR: mix(0.5, 0.95, stop),
    browAngry: stop * 0.5,
    smirk: mix(0.5, 0, stop),
    smile: mix(0.4, 0.2, stop),
    talk: talkAt(t) * 0.85,
    handL: [-212, 118],
    handR: stop > 0.5 ? [250, -160] : [212, 118],
    antennaGlow: 0.9,
    blush: 0.4,
    tilt: shakeHead * 6,
  };
  return (
    <Stage style={st} camera={cam(kf(t, [[a, 1.0], [END, 1.07, ease.linear]]), 560, 1000)}>
      <Svg>
        <NutBag x={790} y={1450} s={1.05 * bag} t={t} />
        {[0, 1, 2].map((i) => (
          <BrazilNut key={i} x={700 + i * 90} y={1440 - (i % 2) * 18} s={0.45 * bag} rot={-20 + i * 25} id={`sp${i}`} />
        ))}
        <Pip id="g" t={t} pose={pose} />
      </Svg>
      <Stamp x={540} y={640} t={t} at={A.bag} text="NOT THE WHOLE BAG!" color={C.red} size={66} />
    </Stage>
  );
};

const GEIGER: [number, number] = [A.brazil1 - 0.02, A.brazil2 - 0.08];
const CUES: Cue[] = [
  [0, 'blips', 0.3],
  [0.05, 'pop', 0.35],
  [A.smarty, 'tick', 0.3],
  [A.more, 'boing', 0.35],
  [A.brazil1 - 0.05, 'thud', 0.5],
  [A.brazil2 - 0.05, 'whoosh-down', 0.3],
  [A.roots, 'whoosh', 0.25],
  [A.radium1, 'zap', 0.3],
  [A.radium2, 'thud', 0.45],
  [A.thousand, 'ding', 0.35],
  [A.and - 0.05, 'whoosh', 0.3],
  [A.calcium, 'pop', 0.35],
  [A.bones, 'zap', 0.3],
  [A.should - 0.05, 'whoosh-down', 0.25],
  [A.nope, 'thud', 0.5],
  [A.handful, 'pop-high', 0.3],
  [A.twist, 'riser', 0.3],
  [A.selenium, 'blips', 0.3],
  [A.day, 'ding', 0.4],
  [A.so2 - 0.05, 'whoosh', 0.3],
  [A.bag, 'thud', 0.5],
];

/** coverAt: render a single clean frame at that second (no captions, no audio) for the cover image. */
export const Episode009: React.FC<{coverAt?: number}> = ({coverAt}) => {
  const current = useCurrentFrame();
  const t = coverAt ?? current / FPS;
  const frame = Math.round(t * FPS);
  const green = clamp(Math.min((t - A.brazil1) / 0.3, (A.and - t) / 0.4));
  const gLen = Math.round((GEIGER[1] - GEIGER[0]) * FPS);
  return (
    <AbsoluteFill style={{background: C.bg0}}>
      <Background t={t} hue={green * 70} />
      <ShotComment t={t} />
      <ShotReveal t={t} />
      <ShotTree t={t} />
      <ShotBones t={t} />
      <ShotPanic t={t} />
      <ShotSelenium t={t} />
      <ShotBag t={t} />
      <TitleChip t={t} episode="FACT #007" line1="MORE RADIOACTIVE" line2="THAN A BANANA?" />
      {coverAt === undefined && (
        <Captions t={t} words={words} chunks={chunks} emphasis={['radioactive', 'more', 'brazil', 'nuts', 'roots', 'radium', 'thousand', 'calcium', 'bones', 'nope', 'tiny', 'twist', 'selenium', 'bag']} />
      )}
      <Grain frame={frame} />
      {coverAt === undefined && (
        <>
          <SoundDesign vo="episodes/ep009/vo.wav" env={env} end={END} cues={CUES} />
          <Sequence from={Math.round(GEIGER[0] * FPS)} durationInFrames={gLen} layout="none">
            <Audio src={staticFile('sfx/geiger-fast.wav')} volume={(f) => 0.45 * Math.min(1, f / 4) * Math.min(1, (gLen - f) / 10)} />
          </Sequence>
          <Sequence from={Math.round((A.radium1 - 0.1) * FPS)} durationInFrames={Math.round((A.and - A.radium1) * FPS)} layout="none">
            <Audio src={staticFile('sfx/geiger-slow.wav')} volume={(f) => 0.22 * Math.min(1, f / 10)} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
