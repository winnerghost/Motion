#!/usr/bin/env node
/**
 * Pip Explains — static page generator.
 *
 *   node build-pages.mjs        (run automatically by `npm run build` / `npm run dev`)
 *
 * Builds every page from content/films.json + partials/*.html into the site root
 * (index.html, films.html, films/<slug>.html, labs.html, play.html, questions.html,
 * about.html, 404.html). Those generated files are not committed: edit the content
 * or this file instead.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/films.json'), 'utf8'));
const part = (n) => fs.readFileSync(path.join(ROOT, 'partials', `${n}.html`), 'utf8');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const YT = 'https://www.youtube.com/@pipexplainsfacts';
const IG = 'https://www.instagram.com/pip.explainsfacts';

const FILMS = DATA.films.map((f) => ({...f, media: `/media/${f.id}.mp4`, poster: `/media/${f.id}.jpg`, href: `/films/${f.slug}`}));
const LONG = DATA.longform.map((f) => ({...f, href: `/films/${f.slug}`}));
const SOON = DATA.upcoming;
const ALL = [...FILMS, ...LONG];
const noLabel = (f) => (f.no.startsWith('R') ? 'Reply' : f.field === 'Long-form' ? 'Long-form' : `No. ${f.no}`);
const metaLine = (f) => `${noLabel(f)} &middot; ${esc(f.field === 'Long-form' ? 'YouTube' : f.field)} &middot; ${esc(f.dur)}`;
const rel = (f) => (f.release ? ` data-release="${f.release}"` : '');
const fieldsOf = [...new Set(FILMS.map((f) => f.field))];
/* the newest film plus older fallbacks, each visible only until the next one drops (see schedule.ts) */
const newest = (render, n = 3) =>
  FILMS.slice(0, n)
    .map((f, i) => ({f, until: i > 0 ? FILMS[i - 1].release : undefined}))
    .filter(({until}) => !until || Date.parse(until) > Date.now() - 3 * 864e5)
    .map(({f, until}) => render(f, until))
    .join('\n          ');

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
const NAV = [
  {key: 'home', href: '/', label: 'Home', caption: 'Curiosity, answered.', preview: '/media/hero.jpg', desc: 'The series'},
  {key: 'films', href: '/films', label: 'Films', caption: 'Every film, with its sources.', preview: FILMS[0].poster, desc: `${FILMS.length} films &middot; twice a day`},
  {key: 'labs', href: '/labs', label: 'Labs', caption: 'Run the experiments yourself.', preview: '/media/ep004.jpg', desc: '3 experiments'},
  {key: 'play', href: '/play', label: 'Fact or myth', caption: 'Five statements a day. Swipe to answer.', preview: '/media/ep002.jpg', desc: 'Daily game'},
  {key: 'questions', href: '/questions', label: 'Questions', caption: 'Every question, indexed.', preview: '/media/ep001.jpg', desc: `${FILMS.length + SOON.length} questions`},
  {key: 'about', href: '/about', label: 'Meet Pip', caption: 'Your host, and how a film is made.', preview: '/media/host.jpg', desc: 'The host'},
];

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */
function shell({key, title, desc, body, og = '/og.jpg', name}) {
  const cur = (k) => (k === key ? ' aria-current="page"' : '');
  return `<!doctype html>
<html lang="en" class="is-loading">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="theme-color" content="#0a0a0c" />
    <link rel="icon" type="image/png" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/icon-180.png" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${og}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script>
      /* decide before the first paint: first visit (intro), arriving through a transition, or quick start */
      (function () {
        var d = document.documentElement;
        try {
          if (sessionStorage.getItem('pip:arrive')) { d.classList.remove('is-loading'); d.classList.add('is-arriving'); }
          else if (sessionStorage.getItem('pip:seen')) { d.classList.remove('is-loading'); d.classList.add('is-quick'); }
        } catch (e) {}
      })();
    </script>
    <link rel="preload" href="/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/instrument-serif-latin-400-italic.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/inter-tight-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
  </head>
  <body data-page="${key}">
    <!-- Intro (first visit only): a bulb flickers on and its spotlight opens onto the stage -->
    <div class="loader" aria-hidden="true">
      <div class="loader__bulb"><i></i></div>
      <div class="loader__cone"></div>
      <div class="loader__word"><span>Pip</span> <em>Explains</em></div>
      <div class="loader__hint label">Turning the lights on</div>
    </div>

    <!-- Page transition: the lights go out where you click, and come back on in the next room -->
    <div class="curtain" aria-hidden="true">
      <div class="curtain__dark"></div>
      <div class="curtain__glow"></div>
      <div class="curtain__bulb"><i></i></div>
      <div class="curtain__title"><span class="label curtain__label">Now entering</span><span class="curtain__name">${esc(name ?? title)}</span></div>
    </div>

    <div class="spot" aria-hidden="true"></div>
    <div class="cursor" aria-hidden="true"><span class="cursor__label"></span></div>
    <div class="chapter label" aria-hidden="true"><span class="chapter__no">00</span><span class="chapter__name"><span>Intro</span></span></div>
    <div class="antenna" aria-hidden="true"><i class="antenna__line"></i><i class="antenna__bulb"></i></div>

    <header class="header">
      <a href="/" class="wordmark" aria-label="Pip Explains, home"${cur('home')}>Pip Explains<i class="dot"></i></a>
      <nav class="header__nav" aria-label="Pages">
        ${NAV.slice(1)
          .map((n) => `<a href="${n.href}"${cur(n.key)}><span data-roll>${n.label}</span></a>`)
          .join('\n        ')}
      </nav>
      <div class="header__right">
        <a class="pill pill--ghost header__sub" href="${YT}" target="_blank" rel="noopener noreferrer"><span data-roll>Subscribe</span></a>
        <button class="menu-btn" aria-expanded="false" aria-controls="menu" data-cursor="Menu">
          <span class="menu-btn__text"><span>Menu</span><span>Close</span></span>
          <span class="menu-btn__icon"><i></i><i></i></span>
        </button>
      </div>
    </header>

    <!-- Menu: the lights go out and Pip's antenna becomes a spotlight -->
    <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1" hidden>
      <div class="menu__dark"></div>
      <div class="menu__floor" aria-hidden="true"></div>
      <div class="menu__pool" aria-hidden="true"><i class="menu__pool-glow"></i></div>
      <div class="menu__beam" aria-hidden="true"></div>
      <div class="menu__inner">
        <nav class="menu__list" aria-label="Pages">
          ${NAV.map(
            (n, i) =>
              `<a href="${n.href}" data-preview="${n.preview}" data-caption="${esc(n.caption)}" data-title="${esc(n.label)}"${cur(n.key)}><span class="menu__no">0${i + 1}</span><span class="menu__txt" data-letters>${n.label}</span><span class="menu__desc">${n.desc}${n.key === key ? ' &middot; <b>You&rsquo;re here</b>' : ''}</span></a>`,
          ).join('\n          ')}
        </nav>
        <div class="menu__side" aria-hidden="true">
          <div class="menu__screen"><img src="${NAV[0].preview}" alt="" class="is-front" /><img src="${NAV[0].preview}" alt="" /><i class="menu__scan"></i><span class="menu__onair label"><i></i>Now lighting</span></div>
          <p class="menu__caption">${esc(NAV[0].caption)}</p>
          <span class="menu__count label"><b>01</b> / 0${NAV.length}</span>
        </div>
        <div class="menu__foot">
          <a href="${YT}" target="_blank" rel="noopener noreferrer" class="link">YouTube <span>@pipexplainsfacts</span></a>
          <a href="${IG}" target="_blank" rel="noopener noreferrer" class="link">Instagram <span>@pip.explainsfacts</span></a>
          ${newest((f, until) => `<a href="${f.href}" class="link menu__latest"${rel(f)}${until ? ` data-until="${until}"` : ''} data-title="${esc(f.title)}" data-poster="${f.poster}">Latest film <span>${esc(f.title)}</span></a>`)}
          <span class="label menu__tag">Next film in <b class="countdown" data-drop>--:--:--</b></span>
        </div>
      </div>
    </div>

    <main data-page="${key}">
${body}
    </main>

    <footer class="footer">
      <div class="footer__cols">
        <div class="footer__col">
          <span class="label">Explore</span>
          ${NAV.map((n) => `<a href="${n.href}" class="link">${n.label}</a>`).join('\n          ')}
        </div>
        <div class="footer__col">
          <span class="label">Latest films</span>
          ${FILMS.slice(0, 4)
            .map((f) => `<a href="${f.href}" class="link"${rel(f)}>${esc(f.title)}</a>`)
            .join('\n          ')}
        </div>
        <div class="footer__col">
          <span class="label">Follow</span>
          <a href="${YT}" target="_blank" rel="noopener noreferrer" class="link">YouTube</a>
          <a href="${IG}" target="_blank" rel="noopener noreferrer" class="link">Instagram</a>
          <span class="footer__next label">Next film in <b class="countdown" data-drop>--:--:--</b></span>
        </div>
      </div>
      <div class="footer__mark" aria-hidden="true" data-mark>Pip Explains</div>
      <div class="footer__bar">
        <span>&copy; <span class="year">2026</span> Pip Explains</span>
        <span class="footer__mid">Curiosity, answered.</span>
        <a href="#top" data-scroll class="link">Back to top &uarr;</a>
      </div>
    </footer>

    <div class="toast" role="status" aria-live="polite"><span class="label toast__label">You found a secret</span><p class="toast__text"></p></div>
    <noscript><style>.loader,.curtain{display:none}html.is-loading{overflow:auto}.mask>*{transform:none!important}[data-reveal]{opacity:1!important;transform:none!important}</style></noscript>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */
const filmCard = (f, extra = '') =>
  `<a class="film" href="${f.href}" data-film="${f.id}" data-field="${esc(f.kind === 'reply' ? 'Replies' : f.field)}"${rel(f)} data-cursor="Watch"${extra}>
                <div class="film__card">
                  <div class="frame frame--film"><video src="${f.media}" poster="${f.poster}" muted loop playsinline preload="none"></video><span class="film__shade"></span></div>
                  <div class="film__meta"><span class="label">${metaLine(f)}</span><h3>${esc(f.title)}</h3></div>
                </div>
              </a>`;
const soonCard = (no, title, field, tag = 'In production', until = '') =>
  `<article class="film film--soon"${until ? ` data-until="${until}"` : ''} data-cursor="Soon">
                <div class="film__card">
                  <div class="frame frame--film frame--soon"><span class="soon__no">${esc(no)}</span><span class="label soon__tag"><i></i>${tag}</span><span class="film__shade"></span></div>
                  <div class="film__meta"><span class="label">No. ${esc(no)} &middot; ${esc(field)} &middot; Coming soon</span><h3>${esc(title)}</h3></div>
                </div>
              </article>`;
/* scheduled films (release still in the future at build time) get a coming-soon stand-in */
const now = Date.now();
const scheduled = FILMS.filter((f) => f.release && Date.parse(f.release) > now - 3 * 864e5);
const standIns = (tag = 'Next drop') => scheduled.map((f) => soonCard(f.no, f.title, f.field, tag, f.release)).join('\n              ');

const pageHero = ({label, title, sub, extra = '', cls = ''}) => `      <section class="phero ${cls}" id="top">
        <div class="phero__text">
          <p class="label section__label phero__label" data-flicker>${label}</p>
          <h1 class="phero__title" data-split>${title}</h1>
          ${sub ? `<p class="phero__sub" data-reveal>${sub}</p>` : ''}
        </div>
        ${extra}
        <span class="phero__scroll label" aria-hidden="true"><i></i>Scroll</span>
      </section>`;

const longCard = (f, cta = 'Watch the full episode') => `<a class="feature__card" href="${f.href}" data-cursor="Watch">
          <div class="frame frame--feature" data-lamp>
            <video src="${f.media}" poster="${f.poster}" muted loop playsinline preload="none" data-inview></video>
            <span class="feature__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
            <span class="feature__time">${esc(f.dur)}</span>
          </div>
          <div class="feature__meta" data-reveal>
            <span class="label">YouTube &middot; Full episode &middot; ${esc(f.dur)}</span>
            <h3>${esc(f.title.charAt(0).toUpperCase() + f.title.slice(1))}</h3>
            <p>${esc(f.short)}</p>
            <ol class="feature__list">
              ${f.myths.map((m) => `<li>${esc(m)}</li>`).join('\n              ')}
            </ol>
            <span class="link link--line">${cta} <span class="arrow">&rarr;</span></span>
          </div>
        </a>`;

const relabel = (html, map) => {
  let out = html;
  for (const [a, b] of map) out = out.split(a).join(b);
  return out;
};

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */
function home() {
  const reel = [...FILMS.map((f) => filmCard(f)), standIns(), ...SOON.slice(0, 2).map((s) => soonCard(s.no, s.title, s.field))].join('\n              ');
  const doors = [
    {href: '/labs', no: '01', t: 'Labs', d: 'Run the experiments from the films, right in your browser.', art: 'labs'},
    {href: '/play', no: '02', t: 'Fact or myth', d: 'Five statements a day. Swipe right for fact, left for myth.', art: 'play'},
    {href: '/questions', no: '03', t: 'Questions', d: 'Every question Pip has answered, and what&rsquo;s coming next.', art: 'questions'},
    {href: '/about', no: '04', t: 'Meet Pip', d: 'The host, the rules we follow, and how a film gets made.', art: 'about'},
  ];
  const art = {
    labs: '<svg viewBox="0 0 200 120"><path class="door__wave" d="M0 60 Q 12 20 25 60 T 50 60 T 75 60 T 100 60 T 125 60 T 150 60 T 175 60 T 200 60" /><path class="door__wave door__wave--2" d="M0 60 Q 12 90 25 60 T 50 60 T 75 60 T 100 60 T 125 60 T 150 60 T 175 60 T 200 60" /></svg>',
    play: '<span class="door__cards"><i>Fact?</i><i>Myth?</i><i>Fact or myth?</i></span>',
    questions: '<span class="door__q">?</span>',
    about: '<span class="door__pip"><img src="/media/host.jpg" alt="" loading="lazy" /></span>',
  };
  return [
    relabel(part('hero'), [
      ['href="#films" data-scroll data-cursor="Watch"', 'href="/films" data-cursor="Watch"'],
      ['<span data-roll>Watch the latest films</span>', '<span data-roll>Watch the films</span>'],
    ]),
    part('manifesto'),
    `      <section class="films" id="films" data-chapter="02|Films">
        <div class="films__sticky">
          <div class="films__head">
            <div>
              <p class="label section__label" data-reveal>02 &mdash; Films</p>
              <h2 class="h2" data-split>Latest films</h2>
            </div>
            <div class="films__aside" data-reveal>
              <p>Two new films every day, at 1 PM and 7 PM IST. Scroll to run the reel, or open any film for the full story and its sources.</p>
              <a class="link link--line" href="/films">Every film <span class="arrow">&rarr;</span></a>
            </div>
          </div>
          <div class="films__stage">
            <div class="films__track">
              ${reel}
              <a class="film film--more" href="/films" data-cursor="Open">
                <div class="film__card">
                  <div class="frame frame--film frame--more">
                    <span class="more__big">Every<br /><em>film.</em></span>
                    <span class="more__link">Open the archive <span class="arrow">&rarr;</span></span>
                    <span class="film__shade"></span>
                  </div>
                </div>
              </a>
            </div>
          </div>
          <div class="films__progress" aria-hidden="true"><i></i><span class="films__count label"><b>01</b> / 00</span></div>
        </div>
      </section>`,
    `      <section class="section feature" id="watch" data-chapter="03|Long-form">
        <p class="label section__label" data-reveal>Long-form &mdash; Episode 01</p>
        <h2 class="h2" data-split>Ten myths, <em>busted.</em></h2>
        ${longCard(LONG[0])}
      </section>`,
    `      <section class="section doors" data-chapter="04|Explore">
        <div class="doors__head">
          <p class="label section__label" data-reveal>04 &mdash; Explore</p>
          <h2 class="h2" data-split>Step into <em>the lab.</em></h2>
        </div>
        <div class="doors__grid">
          ${doors
            .map(
              (d) => `<a class="door door--${d.art}" href="${d.href}" data-title="${d.t}" data-cursor="Enter" data-reveal>
            <i class="door__light"></i>
            <span class="door__no label">${d.no}</span>
            <span class="door__art" aria-hidden="true">${art[d.art]}</span>
            <span class="door__title">${d.t}</span>
            <span class="door__desc">${d.d}</span>
            <span class="door__go label">Enter <span class="arrow">&rarr;</span></span>
          </a>`,
            )
            .join('\n          ')}
        </div>
      </section>`,
    relabel(part('follow'), [['07 &mdash; Follow', '05 &mdash; Follow'], ['data-chapter="07|Follow"', 'data-chapter="05|Follow"']]),
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Films archive                                                       */
/* ------------------------------------------------------------------ */
function films() {
  const sorted = [...FILMS];
  const feat = sorted
    .map((f, i) => ({f, until: i > 0 ? sorted[i - 1].release : undefined}))
    .filter(({f, until}) => !until || Date.parse(until) > now - 3 * 864e5)
    .slice(0, 3)
    .map(
      ({f, until}) => `<a class="featured" href="${f.href}"${rel(f)}${until ? ` data-until="${until}"` : ''} data-cursor="Watch">
          <div class="featured__media" data-lamp><video src="${f.media}" poster="${f.poster}" muted loop playsinline preload="none" data-inview></video></div>
          <div class="featured__text">
            <span class="label featured__badge"><i></i>Newest film</span>
            <span class="label">${metaLine(f)}</span>
            <h2 class="featured__title">${esc(f.title)}</h2>
            <p>${esc(f.short)}</p>
            <span class="pill pill--solid"><span data-roll>Watch &amp; read</span> <span class="arrow">&rarr;</span></span>
          </div>
        </a>`,
    )
    .join('\n        ');
  const chips = [['All', FILMS.length], ...fieldsOf.map((x) => [x, FILMS.filter((f) => f.field === x && f.kind !== 'reply').length]), ['Replies', FILMS.filter((f) => f.kind === 'reply').length]].filter(([, n]) => n > 0);
  const fan = FILMS.slice(0, 5)
    .map((f, i) => `<img src="${f.poster}" alt="" style="--i:${i}" loading="eager" />`)
    .join('');
  return [
    pageHero({
      label: 'Films',
      title: 'Every <em>film.</em>',
      sub: `${FILMS.length} films and counting, two new ones every day. Open any film to watch it, read the full story and check every source.`,
      extra: `<div class="fan" aria-hidden="true">${fan}</div>`,
      cls: 'phero--films',
    }),
    `      <section class="section featured-wrap" data-chapter="01|Newest">
        ${feat}
      </section>`,
    `      <section class="section archive" data-chapter="02|Archive">
        <div class="archive__head">
          <div>
            <p class="label section__label" data-reveal>The archive</p>
            <h2 class="h2" data-split>All the <em>answers.</em></h2>
          </div>
          <div class="chips" role="tablist" aria-label="Filter films" data-reveal>
            ${chips.map(([c, n], i) => `<button class="chip${i === 0 ? ' is-active' : ''}" data-chip="${c}" role="tab" aria-selected="${i === 0}">${c} <b>${n}</b></button>`).join('\n            ')}
          </div>
        </div>
        <div class="fgrid">
          ${FILMS.map((f) => filmCard(f, ' data-tilt')).join('\n          ')}
        </div>
      </section>`,
    `      <section class="section feature" id="watch" data-chapter="03|Long-form">
        <p class="label section__label" data-reveal>Long-form</p>
        <h2 class="h2" data-split>Got five <em>minutes?</em></h2>
        ${longCard(LONG[0])}
      </section>`,
    `      <section class="section upnext" data-chapter="04|Coming soon">
        <p class="label section__label" data-reveal>Coming soon</p>
        <h2 class="h2" data-split>On Pip&rsquo;s <em>desk.</em></h2>
        <ol class="upnext__list">
          ${scheduled.map((f) => `<li data-until="${f.release}" data-reveal><span class="upnext__no">${esc(f.no)}</span><span class="upnext__title">${esc(f.title)}</span><span class="label upnext__when"><i></i>Next drop</span></li>`).join('\n          ')}
          ${SOON.map((s) => `<li data-reveal><span class="upnext__no">${esc(s.no)}</span><span class="upnext__title">${esc(s.title)}</span><span class="label upnext__when">${esc(s.field)}</span></li>`).join('\n          ')}
        </ol>
      </section>`,
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Film page                                                           */
/* ------------------------------------------------------------------ */
const LABS = {
  voice: {href: '/labs#lab-voice', t: 'Lab 01 · Your two voices'},
  tickle: {href: '/labs#lab-tickle', t: 'Lab 02 · The tickle delay'},
  hum: {href: '/labs#lab-hum', t: 'Lab 03 · The Hum-o-meter'},
};
function filmPage(f, i) {
  const list = [...FILMS, ...LONG];
  const next = list[(i + 1) % list.length];
  const prev = list[(i - 1 + list.length) % list.length];
  const long = f.field === 'Long-form';
  const sections = f.sections ?? [{h: 'The ten myths', p: [], list: f.myths}];
  const reply = f.reply
    ? `<div class="reply" data-reveal><span class="label reply__tag">Replying to @${esc(f.reply.user)}</span><div class="reply__card"><span class="reply__av">${esc(f.reply.user[0].toUpperCase())}</span><div><b>${esc(f.reply.user)}</b><p>${esc(f.reply.text)}</p></div></div></div>`
    : '';
  const body = `      <section class="fhero${long ? ' fhero--long' : ''}" id="top"${rel(f)} data-chapter="${esc(noLabel(f))}|${esc(f.field)}">
        <div class="fhero__player" data-lamp>
          <div class="player" data-player>
            <video src="${f.media}" poster="${f.poster}" playsinline preload="metadata"${long ? ' muted loop' : ''}></video>
            <button class="player__big" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></button>
            <div class="player__bar">
              <button class="player__toggle" aria-label="Play or pause"><i></i></button>
              <div class="player__track" role="slider" aria-label="Seek" tabindex="0"><i class="player__fill"></i><i class="player__head"></i></div>
              <span class="player__time label">0:00 / ${esc(f.dur)}</span>
              <button class="player__mute" aria-label="Mute"><i></i></button>
            </div>
            <div class="player__premiere"><span class="label">Premieres in</span><b class="countdown-to" data-to="${f.release ?? ''}">--:--:--</b></div>
          </div>
        </div>
        <div class="fhero__text">
          <a class="back link" href="/films"><span class="arrow">&larr;</span> All films</a>
          <p class="label fhero__meta" data-flicker>${metaLine(f)}</p>
          <h1 class="fhero__title" data-split>${esc(f.title)}</h1>
          ${f.question && f.question !== f.title ? `<p class="fhero__q" data-reveal>${esc(f.question)}</p>` : ''}
          ${reply}
          <p class="fhero__short" data-reveal>${esc(f.short)}</p>
          <div class="fhero__ctas" data-reveal>
            ${long ? `<a class="pill pill--solid" href="${f.url}" target="_blank" rel="noopener noreferrer"><span data-roll>Watch the full episode</span> <span class="arrow">&nearr;</span></a>` : `<a class="pill pill--solid" href="${YT}/shorts" target="_blank" rel="noopener noreferrer"><span data-roll>Watch on YouTube</span> <span class="arrow">&nearr;</span></a>
            <a class="link link--line" href="${IG}" target="_blank" rel="noopener noreferrer">Instagram <span class="arrow">&nearr;</span></a>`}
            <button class="link link--line share-btn" data-share="${esc(f.title)}">Share <span class="arrow">&nearr;</span></button>
          </div>
        </div>
      </section>
      <section class="article" data-chapter="${esc(noLabel(f))}|The science">
        <aside class="article__rail" aria-hidden="true">
          <span class="label">In this film</span>
          <ol>${sections.map((s, k) => `<li data-toc="${k}"><i></i>${esc(s.h)}</li>`).join('')}${f.try ? '<li data-toc="try"><i></i>Try it yourself</li>' : ''}${f.sources ? '<li data-toc="src"><i></i>Sources</li>' : ''}</ol>
        </aside>
        <div class="article__body">
          ${sections
            .map(
              (s, k) => `<div class="article__sec" data-sec="${k}">
            <h2 class="article__h" data-split>${esc(s.h)}</h2>
            ${(s.p ?? []).map((p) => `<p data-reveal>${esc(p)}</p>`).join('\n            ')}
            ${s.list ? `<ol class="article__myths">${s.list.map((m) => `<li data-reveal>${esc(m)}</li>`).join('')}</ol>` : ''}
          </div>`,
            )
            .join('\n          ')}
          ${f.try ? `<div class="article__sec tryit" data-sec="try" data-reveal><span class="label">Try it yourself</span><p>${esc(f.try)}</p>${f.lab ? `<a class="link link--line" href="${LABS[f.lab].href}">${LABS[f.lab].t} <span class="arrow">&rarr;</span></a>` : ''}</div>` : ''}
          ${f.sources ? `<div class="article__sec sources" data-sec="src"><span class="label" data-reveal>Sources</span><ol>${f.sources.map((s) => `<li data-reveal>${esc(s)}</li>`).join('')}</ol></div>` : ''}
        </div>
      </section>
      <section class="nextfilm" data-chapter="Next|Keep watching">
        <a class="nextfilm__link" href="${next.href}" data-title="${esc(next.title)}" data-cursor="Next">
          <span class="label">Next film</span>
          <span class="nextfilm__title">${esc(next.title)}</span>
          <span class="nextfilm__poster"><img src="${next.poster}" alt="" loading="lazy" /></span>
        </a>
        <div class="nextfilm__row">
          <a class="link link--line" href="${prev.href}"><span class="arrow">&larr;</span> ${esc(prev.title)}</a>
          <a class="link link--line" href="/films">All films <span class="arrow">&rarr;</span></a>
        </div>
      </section>`;
  return shell({key: 'films', title: `${f.title} · Pip Explains`, desc: f.short, body, og: f.poster, name: f.title});
}

/* ------------------------------------------------------------------ */
/* Labs, Play, Questions, About                                        */
/* ------------------------------------------------------------------ */
function labs() {
  const grid = relabel(part('labs'), [
    ['<article class="lab lab--voice" data-reveal>', '<article class="lab lab--voice" id="lab-voice" data-reveal>'],
    ['<article class="lab lab--tickle" data-reveal>', '<article class="lab lab--tickle" id="lab-tickle" data-reveal>'],
  ]);
  const inner = grid.slice(grid.indexOf('<div class="labs__grid">'), grid.lastIndexOf('</section>'));
  const hum = `<article class="lab lab--hum" id="lab-hum" data-reveal>
            <header class="lab__head">
              <span class="label">Lab 03 &middot; From film No. 006</span>
              <h3>The Hum-o-meter</h3>
              <p>Pinch your nose, close your mouth, tap start and hum. Pip measures how long your hum survives before the pressure evens out.</p>
            </header>
            <div class="hum">
              <canvas class="hum__viz" width="720" height="200" aria-hidden="true"></canvas>
              <div class="hum__read"><b class="hum__secs">0.0</b><span class="label">seconds</span></div>
              <button class="pill pill--solid hum__go"><span data-roll>Start the Hum-o-meter</span></button>
              <p class="hum__status">Uses your microphone. Nothing is recorded or sent anywhere.</p>
              <p class="hum__best label">Your best: <b>&ndash;</b></p>
            </div>
          </article>
`;
  const withHum = inner.replace(/<\/div>\s*$/, `  ${hum}        </div>\n`);
  return [
    pageHero({label: 'Labs', title: 'Try it <em>yourself.</em>', sub: 'Every film comes with an experiment you can run right here. Nothing you do ever leaves your device.', cls: 'phero--labs', extra: '<svg class="phero__scope" viewBox="0 0 600 160" aria-hidden="true"><path d="M0 80 C 40 80 40 20 80 20 S 120 140 160 140 S 200 20 240 20 S 280 140 320 140 S 360 20 400 20 S 440 140 480 140 S 520 80 600 80" /></svg>'}),
    `      <section class="section labs" id="labs" data-chapter="01|The experiments">
        ${withHum}
      </section>`,
  ].join('\n');
}

function play() {
  const g = relabel(part('game'), [
    ['04 &mdash; Daily game', 'Today&rsquo;s set'],
    ['data-chapter="04|Fact or myth"', 'data-chapter="01|Today&rsquo;s set"'],
  ]);
  return [
    pageHero({label: 'Daily game', title: 'Fact or <em>myth?</em>', sub: 'Five statements a day, every one checked against real science. Swipe right for fact, left for myth, and keep your streak alive.', cls: 'phero--play', extra: '<div class="phero__deck" aria-hidden="true"><i>Bats are blind.</i><i>Bananas are radioactive.</i><i>Goldfish forget in 3 seconds.</i></div>'}),
    g,
  ].join('\n');
}

function questions() {
  const rows = [
    ...FILMS.map((f) => ({no: f.no, t: f.question ?? f.title, field: f.field, rel: f.release, status: 'released', a: f.short, href: f.href})),
    ...SOON.map((s) => ({no: s.no, t: s.title, field: s.field, status: 'upcoming', a: s.short})),
  ].sort((a, b) => (a.no > b.no ? 1 : -1));
  return [
    pageHero({label: 'The index', title: 'Every <em>question.</em>', sub: `${rows.length} questions so far. Tap any of them for the short answer, then open the film for the full story.`, cls: 'phero--questions', extra: '<span class="phero__qmark" aria-hidden="true">?</span>'}),
    `      <section class="section index" id="index" data-chapter="01|The index">
        <div class="index__head">
          <p class="label section__label" data-reveal>Answered &amp; upcoming</p>
          <div class="filters" role="tablist" aria-label="Filter questions" data-reveal>
            <button class="filter is-active" data-filter="all" role="tab" aria-selected="true">All</button>
            <button class="filter" data-filter="released" role="tab" aria-selected="false">Released</button>
            <button class="filter" data-filter="upcoming" role="tab" aria-selected="false">Upcoming</button>
            <i class="filters__ind"></i>
          </div>
        </div>
        <ol class="qlist">
          ${rows
            .map(
              (r) => `<li class="q" data-status="${r.status}"${r.rel ? ` data-release="${r.rel}"` : ''} data-reveal><button class="q__row" aria-expanded="false"><span class="q__no">${esc(r.no)}</span><span class="q__title">${esc(r.t)}</span><span class="q__field">${esc(r.field)}</span><span class="q__status">${r.status === 'released' ? 'Released' : 'Upcoming'}</span><span class="q__icon"></span></button><div class="q__body"><div><p>${esc(r.a)}</p>${r.href ? `<a class="q__film link link--line" href="${r.href}">Watch the film &amp; read more <span class="arrow">&rarr;</span></a>` : ''}</div></div></li>`,
            )
            .join('\n          ')}
        </ol>
        <div class="ask" data-reveal>
          <p class="ask__t">Got a question for Pip?</p>
          <p class="ask__d">Leave it in the comments of any film. The best ones become episodes, with your name on the card.</p>
          <a class="pill pill--solid" href="${YT}/shorts" target="_blank" rel="noopener noreferrer"><span data-roll>Ask on YouTube</span> <span class="arrow">&nearr;</span></a>
        </div>
      </section>`,
  ].join('\n');
}

function about() {
  const steps = [
    ['A question', 'Every film starts with something people genuinely wonder about, often straight from your comments.'],
    ['The research', 'Peer-reviewed studies and expert sources. If the science isn&rsquo;t settled, the film says so.'],
    ['The script', 'Under a minute, no filler. The answer has to be clear enough to explain to a friend.'],
    ['Pip&rsquo;s voice', 'Pip records the narration, and every word is timed so the animation can move with it.'],
    ['The animation', 'Every shot is drawn and animated for the story, frame by frame, in code.'],
    ['The sources', 'The studies behind every answer go in the description, and on this site.'],
  ];
  const host = relabel(part('host'), [['05 &mdash; The host', 'The host'], ['data-chapter="05|The host"', 'data-chapter="01|The host"']]);
  return [
    pageHero({label: 'About', title: 'Meet <em>Pip.</em>', sub: 'A small, endlessly curious host with a lightbulb for an antenna, and a simple promise: real answers, made properly.', cls: 'phero--about'}),
    host,
    `      <section class="section process" data-chapter="02|How a film is made">
        <p class="label section__label" data-reveal>How a film is made</p>
        <h2 class="h2" data-split>From question to <em>answer.</em></h2>
        <ol class="process__list">
          <i class="process__line" aria-hidden="true"><i></i></i>
          ${steps.map(([t, d], i) => `<li class="step" data-reveal><span class="step__no">0${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ol>
      </section>`,
    `      <section class="section stats" data-chapter="03|So far">
        <div class="stats__grid">
          <div class="stat" data-reveal><b data-count="${FILMS.length}">0</b><span class="label">Films</span></div>
          <div class="stat" data-reveal><b data-count="2">0</b><span class="label">New films a day</span></div>
          <div class="stat" data-reveal><b data-count="${FILMS.reduce((n, f) => n + (f.sources?.length ?? 0), 0)}">0</b><span class="label">Sources cited</span></div>
          <div class="stat" data-reveal><b data-count="3">0</b><span class="label">Labs to try</span></div>
        </div>
      </section>`,
    relabel(part('follow'), [['07 &mdash; Follow', 'Follow'], ['data-chapter="07|Follow"', 'data-chapter="04|Follow"']]),
  ].join('\n');
}

function notFound() {
  return `      <section class="phero phero--404" id="top">
        <div class="phero__text">
          <p class="label section__label phero__label" data-flicker>Error 404</p>
          <h1 class="phero__title" data-split>Lights <em>out.</em></h1>
          <p class="phero__sub" data-reveal>This room doesn&rsquo;t exist, even Pip&rsquo;s antenna can&rsquo;t find it. Try one of these instead.</p>
          <div class="hero__ctas nf__ctas" data-reveal>
            <a class="pill pill--solid" href="/"><span data-roll>Back home</span> <span class="arrow">&rarr;</span></a>
            <a class="link link--line" href="/films">Watch the films <span class="arrow">&rarr;</span></a>
          </div>
        </div>
        <span class="phero__qmark" aria-hidden="true">404</span>
      </section>`;
}

/* ------------------------------------------------------------------ */
/* Write                                                               */
/* ------------------------------------------------------------------ */
const out = [];
const write = (rel_, html) => {
  const p = path.join(ROOT, rel_);
  fs.mkdirSync(path.dirname(p), {recursive: true});
  fs.writeFileSync(p, html);
  out.push(rel_);
};
const desc = 'A daily animated science series. Two new questions every day, researched properly and answered in under a minute, with sources.';
fs.rmSync(path.join(ROOT, 'films'), {recursive: true, force: true});
write('index.html', shell({key: 'home', title: 'Pip Explains · Curiosity, answered.', desc, body: home(), name: 'Home'}));
write('films.html', shell({key: 'films', title: 'Films · Pip Explains', desc: 'Every Pip Explains film, with the full story and its sources.', body: films(), name: 'Films'}));
ALL.forEach((f, i) => write(`films/${f.slug}.html`, filmPage(f, i)));
write('labs.html', shell({key: 'labs', title: 'Labs · Pip Explains', desc: 'Run the experiments from the films, right in your browser.', body: labs(), name: 'Labs'}));
write('play.html', shell({key: 'play', title: 'Fact or myth · Pip Explains', desc: 'Five statements a day. Swipe right for fact, left for myth.', body: play(), name: 'Fact or myth'}));
write('questions.html', shell({key: 'questions', title: 'Questions · Pip Explains', desc: 'Every question Pip has answered, and what is coming next.', body: questions(), name: 'Questions'}));
write('about.html', shell({key: 'about', title: 'Meet Pip · Pip Explains', desc: 'Meet Pip, the host, and see how a film is made.', body: about(), name: 'Meet Pip'}));
write('404.html', shell({key: 'notfound', title: 'Lights out · Pip Explains', desc, body: notFound(), name: 'Lights out'}));
fs.writeFileSync(path.join(ROOT, 'pages.json'), JSON.stringify(out, null, 2));
console.log(`built ${out.length} pages`);
