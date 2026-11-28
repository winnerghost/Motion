import {$, html, reduced} from './core';

/* ================================================================== */
/* Page transitions: lights out, lights on                              */
/* Leaving: darkness spreads from the point you clicked, Pip's bulb     */
/* flickers on in the dark and the next room's name appears.            */
/* Arriving: the new page starts dark (decided in <head>, before the    */
/* first paint), the bulb flares and the light opens out from it.       */
/* Works in every browser: it's a real page load under a curtain.       */
/* ================================================================== */

const KEY = 'pip:arrive';
const NAMES: Record<string, string> = {'/': 'Home', '/films': 'Films', '/labs': 'Labs', '/play': 'Fact or myth', '/questions': 'Questions', '/about': 'Meet Pip'};
let busy = false;

const clean = (p: string) => (p.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1') || '/');

function titleFor(url: URL, fallback?: string) {
  if (fallback) return fallback;
  const p = clean(url.pathname);
  if (NAMES[p]) return NAMES[p];
  const slug = p.split('/').pop() ?? '';
  return slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export function isInternal(a: HTMLAnchorElement) {
  if (!a.href || a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('href')?.startsWith('#')) return false;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return false;
  if (clean(url.pathname) === clean(location.pathname)) return false;
  return /^(\/|\/[\w-]+(\/[\w-]+)?(\.html)?)$/.test(url.pathname);
}

export function navigate(href: string, opts: {x?: number; y?: number; title?: string} = {}) {
  if (busy) return;
  busy = true;
  const url = new URL(href, location.href);
  const name = titleFor(url, opts.title);
  try {
    sessionStorage.setItem(KEY, name);
  } catch {
    /* private mode: arrive without the curtain */
  }
  if (reduced) {
    location.href = url.href;
    return;
  }
  const curtain = $('.curtain');
  curtain.style.setProperty('--cx', `${opts.x ?? window.innerWidth / 2}px`);
  curtain.style.setProperty('--cy', `${opts.y ?? window.innerHeight / 2}px`);
  $('.curtain__name').textContent = name;
  html.classList.remove('is-revealing', 'is-arriving');
  void curtain.offsetWidth;
  html.classList.add('is-leaving');
  window.setTimeout(() => (location.href = url.href), 760);
  // if the browser never leaves (offline, blocked), give the page back
  window.setTimeout(() => {
    html.classList.remove('is-leaving');
    busy = false;
  }, 6000);
}

/** called once the new page is ready to be seen */
export function arrive(onOpen: () => void) {
  const arriving = html.classList.contains('is-arriving');
  try {
    const name = sessionStorage.getItem(KEY);
    if (name) $('.curtain__name').textContent = name;
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  if (!arriving) return onOpen();
  html.classList.add('is-revealing');
  window.setTimeout(onOpen, reduced ? 0 : 420);
  window.setTimeout(() => html.classList.remove('is-arriving', 'is-revealing'), reduced ? 0 : 1700);
}

export function initTransitions() {
  // every internal link: lights out from where you clicked
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a || !isInternal(a)) return;
    e.preventDefault();
    navigate(a.href, {x: e.clientX || undefined, y: e.clientY || undefined, title: a.dataset.title});
  });

  // prefetch on intent, and the main rooms once the page is idle
  const seen = new Set<string>();
  const prefetch = (href: string) => {
    if (seen.has(href)) return;
    seen.add(href);
    const l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = href;
    document.head.appendChild(l);
  };
  const intent = (e: Event) => {
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href]');
    if (a && isInternal(a)) prefetch(a.href);
  };
  document.addEventListener('pointerover', intent, {passive: true});
  document.addEventListener('touchstart', intent, {passive: true});
  const idle = (window as Window & {requestIdleCallback?: (fn: () => void) => number}).requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 2500));
  idle(() => Object.keys(NAMES).forEach((p) => p !== clean(location.pathname) && prefetch(p)));

  // back/forward cache: never come back to a dark page
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    busy = false;
    html.classList.remove('is-leaving', 'is-arriving', 'is-revealing', 'menu-open', 'menu-closing', 'menu-blackout');
    const menu = document.querySelector<HTMLElement>('.menu');
    if (menu) menu.hidden = true;
  });
}
