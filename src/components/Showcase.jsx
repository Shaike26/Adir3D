import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data.js';

const base = import.meta.env.BASE_URL;
const still = () =>
  document.documentElement.classList.contains('a11y-still') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = (t) => 1 - Math.pow(1 - t, 3); // ease-out cubic for each wipe

/**
 * "חללים עם משמעות": a pinned showcase, the walk's row of doors. Each project gets one
 * screen of scroll; its photograph is a pair of door leaves that swing open on their outer
 * hinges to let you through to the next project, which settles from a step back behind them.
 * Under reduced motion the photographs simply switch.
 */
export default function Showcase() {
  const sec = useRef(null);
  const figs = useRef([]);
  const [k, setK] = useState(0);

  useEffect(() => {
    // the wipes chase the scroll with the same weighted glide as the opening film,
    // so a mouse wheel's steps read as one smooth move instead of jumps
    let raf = 0, cur = -1, target = 0, box = null, lastK = -1;
    // the section's place on the page is measured on resize only; scrolling just reads scrollY
    const size = () => {
      const s = sec.current;
      if (!s) return;
      const r = s.getBoundingClientRect();
      box = { top: r.top + window.scrollY, total: r.height - window.innerHeight };
    };
    const measure = () => {
      if (!box) size();
      if (!box) return 0;
      const t = -(box.top - window.scrollY);
      return (box.total > 0 ? clamp(t / box.total, 0, 1) : 0) * (PROJECTS.length - 1);
    };
    const paint = (pos) => {
      const s = sec.current;
      if (!s) return;
      const quick = still();
      let active = 0;
      figs.current.forEach((el, i) => {
        if (!el) return;
        // a project's doors open as you move on to the next one; the next waits behind, a step back
        let o = clamp((pos - i - 0.3) / 0.4, 0, 1);      // doors part in the middle of the stretch, each project holds still first
        let t = i === 0 ? 1 : clamp((pos - (i - 1) - 0.3) / 0.4, 0, 1); // how far we have walked up to it
        if (t >= 0.5) active = i; // the copy changes as the doors pass halfway
        if (quick) { o = o >= 0.5 ? 1 : 0; t = t >= 0.5 ? 1 : 0; }
        el.style.setProperty('--open', ease(o).toFixed(4));
        el.style.setProperty('--zoom', quick ? 1 : (1.05 - 0.05 * ease(t)).toFixed(4)); // a small step back, so it doesn't compete with the doors
      });
      s.style.setProperty('--show-p', (pos / (PROJECTS.length - 1)).toFixed(4));
      if (active !== lastK) { lastK = active; setK(active); }
    };
    const tick = () => {
      raf = 0;
      const d = target - cur;
      if (cur < 0 || still() || Math.abs(d) < 0.002) cur = target;
      else { cur += d * 0.14; raf = requestAnimationFrame(tick); }
      paint(cur);
    };
    let lastT = -1;
    // when scrolling comes to rest with the doors half open, glide to the nearest project, so the
    // showcase never sits between two photographs (most noticeable on phones, where a flick ends anywhere)
    let idle = 0;
    const settle = () => {
      if (!box || still() || box.total <= 0) return;
      const y = window.scrollY, t = y - box.top;
      if (t <= 0 || t >= box.total) return;
      const pos = (t / box.total) * (PROJECTS.length - 1), f = pos - Math.floor(pos);
      if (f < 0.28 || f > 0.72) return;                        // already holding on a project
      const to = Math.round(pos);
      window.scrollTo({ top: box.top + (to / (PROJECTS.length - 1)) * box.total + (to ? 0 : 1), behavior: 'smooth' });
    };
    const on = () => {
      clearTimeout(idle); idle = setTimeout(settle, 180);
      target = measure();
      if (target === lastT && cur === target) return; // off this section: no work while the rest scrolls
      lastT = target;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const resize = () => { size(); on(); };
    size(); target = measure(); cur = target; paint(cur);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    ro?.observe(document.body);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', resize); ro?.disconnect(); cancelAnimationFrame(raf); clearTimeout(idle); };
  }, []);

  return (
    <section ref={sec} className="show" id="projects" aria-labelledby="show-h" data-room="04">
      <div className="show__stage">
        <div className="show__grid">
          <div className="show__copy">
            <p className="eyebrow">עבודות אחרונות בעיצוב פנים</p>
            <h2 id="show-h" className="sec-title">חללים עם <span>משמעות.</span></h2>
            <div className="show__items">
              {PROJECTS.map((p, i) => (
                <article key={p.slug} className={`show__item${k === i ? ' show__item--in' : ''}`} aria-hidden={k !== i}>
                  <p className="show__count"><bdi dir="ltr">{String(i + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}</bdi> · {p.kind}</p>
                  <h3 className="show__title">{p.title}</h3>
                  <p className="show__place">{p.place}</p>
                  <p className="show__lead">{p.lead}</p>
                  <a className="btn btn--dark gem" href={`#p-${p.slug}`} tabIndex={k === i ? 0 : -1}>לפרויקט המלא</a>
                </article>
              ))}
            </div>
            <ol className="show__ticks" aria-label="פרויקטים">
              {PROJECTS.map((p, i) => (
                <li key={p.slug} className={k === i ? 'on' : ''}><a href={`#p-${p.slug}`}>{p.title}</a></li>
              ))}
            </ol>
          </div>
          <div className="show__media">
            {PROJECTS.map((p, i) => (
              <a key={p.slug} href={`#p-${p.slug}`} className="show__fig" ref={(el) => (figs.current[i] = el)}
                data-follow="לפרויקט" tabIndex={-1} aria-hidden={k !== i} style={{ zIndex: PROJECTS.length - i }}>
                {/* the photograph is cut down the middle into two door leaves, each hinged on its outer edge */}
                <span className="show__leaf show__leaf--r">
                  <img src={`${base}media/proj/${p.img}01.webp`} alt={`${p.title}, ${p.place}`} loading={i ? 'lazy' : 'eager'} decoding="async" width="1600" height="1066" />
                </span>
                <span className="show__leaf show__leaf--l" aria-hidden="true">
                  <img src={`${base}media/proj/${p.img}01.webp`} alt="" loading={i ? 'lazy' : 'eager'} decoding="async" width="1600" height="1066" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
