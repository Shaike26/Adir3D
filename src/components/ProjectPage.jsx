import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data.js';
import { justify, useRowTarget } from './Justified.js';
import { ReadAlong } from './Motion.jsx';

const base = import.meta.env.BASE_URL;
const src = (p, i) => `${base}media/proj/${p.img}${String(i + 1).padStart(2, '0')}.webp`;

/** One project: his write-up, specs and photo credit, then the gallery. */
export default function ProjectPage({ slug, onBrief }) {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const p = PROJECTS[idx];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const [open, setOpen] = useState(-1);
  const dlg = useRef(null);
  const target = useRowTarget();

  useEffect(() => {
    const d = dlg.current;
    if (open >= 0 && d && !d.open) d.showModal();
    if (open < 0 && d?.open) d.close();
  }, [open]);

  if (!p) return null;
  // the first photograph is the cover; the rest are laid out in justified rows
  const rows = justify(Array.from({ length: p.n - 1 }, (_, k) => ({ i: k + 1, ar: p.ar[k + 1] })), target);
  const order = rows.flat().map((it) => it.i); // the lightbox follows the order on screen
  const step = (d) => setOpen((o) => order[(order.indexOf(o) + d + order.length) % order.length]);

  return (
    <article className="proj-page" aria-labelledby="pp-h">
      <header className="pp-hero" data-sp>
        <img className="pp-hero__img" src={src(p, 0)} alt={p.alts[0]} width="1600" height="1066" fetchpriority="high" />
        <div className="pp-hero__shade" />
        <div className="wrap pp-hero__copy">
          <a className="pp-back" href="#projects">→ כל הפרויקטים</a>
          <p className="eyebrow">{p.kind}</p>
          <h1 id="pp-h" className="pp-title">{p.title}</h1>
          <p className="pp-place">{p.place}</p>
        </div>
      </header>

      <section className="band band--paper">
        <div className="wrap pp-body">
          <div className="pp-text">
            <ReadAlong className="pp-lead">{p.lead}</ReadAlong>
            {p.body.map((t, i) => <p key={i} data-reveal style={{ '--i': i + 1 }}>{t}</p>)}
          </div>
          <aside className="pp-specs" aria-label="פרטי הפרויקט" data-sp>
            <dl>
              {p.specs.map(([k, v], i) => (<div key={k} style={{ '--i': i }}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
            <button className="btn btn--dark gem" onClick={onBrief}>פרויקט דומה? בואו נדבר</button>
          </aside>
        </div>
      </section>

      <section className="band pp-gallery-band" aria-label="גלריה">
        <div className="wrap">
          <ul className="pp-gallery">
            {rows.map((row, r) => row.map(({ i, ar }, n) => (
              <li key={i} data-sp style={{ '--i': n, '--ar': ar, flexGrow: ar }} className={n === 0 ? 'pp-row-start' : undefined}>
                <button className="pp-shot" onClick={() => setOpen(i)} data-follow="הגדלה" aria-label={`הגדלה: ${p.alts[i]}`}>
                  <img src={src(p, i)} alt={p.alts[i]} loading="lazy" decoding="async" />
                </button>
              </li>
            )).concat(r < rows.length - 1 ? [<li key={`br${r}`} className="pp-break" aria-hidden="true" />] : []))}
          </ul>
          <p className="pp-credit">צילום: {p.specs.find((s) => s[0] === 'צילום')?.[1]}</p>
        </div>
      </section>

      <a className="pp-next" href={`#p-${next.slug}`} data-follow="לפרויקט הבא" data-sp>
        <img src={src(next, 0)} alt="" loading="lazy" decoding="async" />
        <span className="pp-next__shade" />
        <span className="wrap pp-next__copy">
          <span className="eyebrow">הפרויקט הבא</span>
          <span className="pp-next__title">{next.title}</span>
          <span className="pp-place">{next.place}</span>
        </span>
      </a>

      <dialog ref={dlg} className="lightbox" aria-label={open > 0 ? p.alts[open] : p.title} onClose={() => setOpen(-1)}
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); } if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); } }}>
        {open > 0 && <img key={open} src={src(p, open)} alt={p.alts[open]} />}
        <p className="lightbox__cap">{open > 0 ? p.alts[open] : ''}</p>
        <div className="lightbox__nav">
          <button className="lb-btn" onClick={() => step(-1)} aria-label="הקודם">→</button>
          <button className="lb-btn" onClick={() => setOpen(-1)} aria-label="סגירה">×</button>
          <button className="lb-btn" onClick={() => step(1)} aria-label="הבא">←</button>
        </div>
      </dialog>
    </article>
  );
}
