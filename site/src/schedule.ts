/* ================================================================== */
/* Scheduled releases                                                   */
/* data-release="<ISO>": exists only from that moment.                  */
/* data-until="<ISO>":   exists only until that moment.                 */
/* Index rows switch status instead; a film page that isn't out yet     */
/* turns into a premiere page with a countdown. Runs before anything    */
/* else reads the DOM, so the reel, counters and menu see the result.   */
/* ================================================================== */
export function applySchedule() {
  const now = Date.now();
  const due = (iso?: string) => !!iso && Date.parse(iso) <= now;
  document.querySelectorAll<HTMLElement>('[data-release]').forEach((el) => {
    const on = due(el.dataset.release);
    if (el.classList.contains('fhero')) {
      if (!on) document.documentElement.classList.add('is-premiere');
      return;
    }
    if (el.classList.contains('q')) {
      el.dataset.status = on ? 'released' : 'upcoming';
      const label = el.querySelector('.q__status');
      if (label) label.textContent = on ? 'Released' : 'Upcoming';
      if (!on) el.querySelector('.q__film')?.remove();
      return;
    }
    if (!on) el.remove();
  });
  document.querySelectorAll<HTMLElement>('[data-until]').forEach((el) => {
    if (due(el.dataset.until)) el.remove();
  });

  // the newest released film in each reel/grid wears the "New" badge
  document.querySelectorAll<HTMLElement>('.films__track, .fgrid').forEach((list) => {
    list.querySelectorAll<HTMLElement>('.film[data-film]').forEach((f, i) => {
      const badge = f.querySelector('.film__badge');
      if (i === 0 && !badge) {
        const b = document.createElement('span');
        b.className = 'film__badge';
        b.textContent = 'New';
        f.querySelector('.film__shade')?.before(b);
      } else if (i > 0) badge?.remove();
    });
  });
  const newest = document.querySelector<HTMLAnchorElement>('.menu__latest');
  const films = document.querySelector<HTMLElement>('.menu__list a[href="/films"]');
  if (newest?.dataset.poster && films) films.dataset.preview = newest.dataset.poster;
  const count = document.querySelector('.films__count');
  if (count) count.innerHTML = `<b>01</b> / ${String(document.querySelectorAll('.films__track .film').length).padStart(2, '0')}`;
}
