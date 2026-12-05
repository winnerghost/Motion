import React from 'react';
import {Composition} from 'remotion';
import {PipSheet} from './PipSheet';
import {WombatSheet} from './WombatSheet';
import {ClipHello, ClipMachine, ClipSleep, WEB_FPS} from './web/WebClips';
import {LuxHero, LuxHost, LuxOg, LUX_FPS} from './web/LuxClips';
import {Avatar, Banner} from './brand/Brand';
import {PipCutout} from './brand/PipCutout';
import {Brain10, MythStamp, PipPoseStill} from './brand/Ingredients';
import {LongMyths, LF01_DURATION} from './longform/lf01/Episode';
import {LFPS, LW, LH} from './longform/kit';
import {LF01Thumb} from './longform/lf01/Thumb';
import {Episode001, EP001_DURATION} from './episodes/ep001/Episode';
import {Episode002, EP002_DURATION} from './episodes/ep002/Episode';
import {Episode003, EP003_DURATION} from './episodes/ep003/Episode';
import {Episode004, EP004_DURATION} from './episodes/ep004/Episode';
import {Episode005, EP005_DURATION} from './episodes/ep005/Episode';
import {Episode006, EP006_DURATION} from './episodes/ep006/Episode';
import {Episode007, EP007_DURATION} from './episodes/ep007/Episode';
import {Episode008, EP008_DURATION} from './episodes/ep008/Episode';
import {Episode009, EP009_DURATION} from './episodes/ep009/Episode';
import {Experiment01, EXP01_DURATION} from './episodes/exp01/Episode';
import {Experiment02, EXP02_DURATION} from './episodes/exp02/Episode';
import {Experiment03, EXP03_DURATION} from './episodes/exp03/Episode';
import {Experiment04, EXP04_DURATION} from './episodes/exp04/Episode';
import {WhatWouldYouDo01, WWYD01_DURATION} from './episodes/wwyd01/Episode';
import {WhatWouldYouDo02, WWYD02_DURATION} from './episodes/wwyd02/Episode';
import {WhatWouldYouDo03, WWYD03_DURATION} from './episodes/wwyd03/Episode';
import {WhatWouldYouDo04, WWYD04_DURATION} from './episodes/wwyd04/Episode';
import {loadFonts} from './lib/theme';
import {FPS, W, H} from './lib/anim';

loadFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="EP001-tickle" component={Episode001} durationInFrames={EP001_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP002-tickle-foot-reply" component={Episode002} durationInFrames={EP002_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP003-wombat-cubes" component={Episode003} durationInFrames={EP003_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP004-recorded-voice" component={Episode004} durationInFrames={EP004_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP005-no-head-reply" component={Episode005} durationInFrames={EP005_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP006-bananas" component={Episode006} durationInFrames={EP006_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="WWYD04-cake" component={WhatWouldYouDo04} durationInFrames={WWYD04_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="WWYD04-cover" component={WhatWouldYouDo04} defaultProps={{coverAt: 7.7}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WWYD03-teacher" component={WhatWouldYouDo03} durationInFrames={WWYD03_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="WWYD03-cover" component={WhatWouldYouDo03} defaultProps={{coverAt: 5.0}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WWYD02-wave" component={WhatWouldYouDo02} durationInFrames={WWYD02_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="WWYD02-cover" component={WhatWouldYouDo02} defaultProps={{coverAt: 8.9}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WWYD01-wrong-chat" component={WhatWouldYouDo01} durationInFrames={WWYD01_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="WWYD01-cover" component={WhatWouldYouDo01} defaultProps={{coverAt: 6.6}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EXP04-updown2" component={Experiment04} durationInFrames={EXP04_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EXP04-cover" component={Experiment04} defaultProps={{coverAt: 11.0}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EXP03-ear" component={Experiment03} durationInFrames={EXP03_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EXP03-cover" component={Experiment03} defaultProps={{coverAt: 15.9}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EXP01-song" component={Experiment01} durationInFrames={EXP01_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EXP01-cover" component={Experiment01} defaultProps={{coverAt: 21.0}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EXP02-updown" component={Experiment02} durationInFrames={EXP02_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EXP02-cover" component={Experiment02} defaultProps={{coverAt: 11.2}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EP009-brazil-nuts" component={Episode009} durationInFrames={EP009_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP009-cover" component={Episode009} defaultProps={{coverAt: 7.4}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EP008-hum" component={Episode008} durationInFrames={EP008_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP008-cover" component={Episode008} defaultProps={{coverAt: 6.9}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EP007-fingers" component={Episode007} durationInFrames={EP007_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="EP007-cover" component={Episode007} defaultProps={{coverAt: 2.62}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EP006-cover" component={Episode006} defaultProps={{coverAt: 1.75}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="EP005-cover" component={Episode005} defaultProps={{coverAt: 9.3}} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="LF01-10-myths" component={LongMyths} durationInFrames={LF01_DURATION} fps={LFPS} width={LW} height={LH} />
    <Composition id="LF01-thumbnail" component={LF01Thumb} durationInFrames={1} fps={LFPS} width={1280} height={720} />
    <Composition id="PipSheet" component={PipSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="WombatSheet" component={WombatSheet} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="Web-Hello" component={ClipHello} durationInFrames={8 * WEB_FPS} fps={WEB_FPS} width={1080} height={1080} />
    <Composition id="Web-Machine" component={ClipMachine} durationInFrames={8 * WEB_FPS} fps={WEB_FPS} width={1080} height={1080} />
    <Composition id="Web-Sleep" component={ClipSleep} durationInFrames={6 * WEB_FPS} fps={WEB_FPS} width={1080} height={1080} />
    <Composition id="Lux-Hero" component={LuxHero} durationInFrames={8 * LUX_FPS} fps={LUX_FPS} width={1080} height={1350} />
    <Composition id="Lux-Host" component={LuxHost} durationInFrames={6 * LUX_FPS} fps={LUX_FPS} width={1080} height={1080} />
    <Composition id="Lux-Og" component={LuxOg} durationInFrames={1} fps={LUX_FPS} width={1200} height={630} />
    <Composition
      id="Pip-Poster-Curious"
      component={PipCutout}
      defaultProps={{
        mirror: true,
        pose: {scale: 1.9, lookX: -0.5, lookY: -0.85, browL: 0.85, browR: 0.7, smile: 0.25, mouthOpen: 0.16, mouthW: 0.72, lid: 0, tilt: -6, antennaGlow: 1, blush: 0.3, handL: [-205, 80], handR: [196, 66]},
      }}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition id="Ingredient-Pip-shocked" component={PipPoseStill} defaultProps={{pose: 'shocked'}} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Ingredient-Pip-pointing" component={PipPoseStill} defaultProps={{pose: 'pointing'}} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Ingredient-Pip-skeptical" component={PipPoseStill} defaultProps={{pose: 'skeptical'}} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Ingredient-Pip-happy" component={PipPoseStill} defaultProps={{pose: 'happy'}} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Ingredient-Pip-worried" component={PipPoseStill} defaultProps={{pose: 'worried'}} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Ingredient-MythStamp" component={MythStamp} durationInFrames={1} fps={FPS} width={1400} height={800} />
    <Composition id="Ingredient-Brain10" component={Brain10} durationInFrames={1} fps={FPS} width={1200} height={700} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerSafeArea" component={Banner} defaultProps={{showSafeArea: true}} durationInFrames={1} fps={FPS} width={2560} height={1440} />
  </>
);
