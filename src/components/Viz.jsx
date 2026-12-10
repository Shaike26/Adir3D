import { useEffect, useRef, useState } from 'react';
import { VIZ, CATS } from '../data.js';

const base = import.meta.env.BASE_URL;
const src = (it) => (it.video ? `${base}media/loops/${it.id}.mp4` : `${base}media/viz/${it.id}.webp`);
const poster = (it) => `${base}media/loops/${it.id}.jpg`;
const still = () =>
  document.documentElement.classList.contains('a11y-still') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A photo that fades in once decoded, over its own placeholder colour (no pop-in). */
function Shot({ it, warm }) {
  const [ready, setReady] = useState(false);
  return (
    <img src={src(it)} alt={it.alt} loading={warm ? 'eager' : 'lazy'} decoding="async" width="1400" height="788"
      className={ready ? 'is-ready' : undefined}
      onLoad={(e) => { const im = e.currentTarget; (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).finally(() => setReady(true)); }}
      ref={(im) => { if (im && im.complete && im.naturalWidth && !ready) setReady(true); }} />
  );
}

/** A muted loop that plays only while on screen (and never under reduced motion). */
function Loop({ it }) {
  const v = useRef(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    // play only while mostly on screen: several loops decoding at once was the gallery's biggest per-frame cost
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6 && !still()) { el.play().catch(() => {}); } else { el.pause(); }
    }, { threshold: [0, 0.6] });
    io.observe(el);
    const vis = () => { if (document.hidden) el.pause(); };
    document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <video ref={v} src={src(it)} poster={poster(it)} muted loop playsInline preload="none" aria-hidden="true" />;
}

/* Tiles are dealt in groups of three so every filter ends on a full row.
   Wide screens (3 columns): a large tile with two beside it, then a row of
   three, then the large tile on the other side; a remainder becomes one
   panorama or a wide + small pair. Tablets (2 columns): the first of each
   group runs full width. */
function shape(i, n) {
  const g = Math.floor(i / 3), j = i % 3, rest = n % 3, tail = i >= n - rest;
  if (tail) return rest === 1 ? 't3-p t2-f' : j === 0 ? 't3-w' : '';
  const c3 = j === 0 ? (g % 4 === 0 ? 't3-bs' : g % 4 === 2 ? 't3-be' : '') : '';
  return `${c3}${j === 0 ? ' t2-f' : ''}`.trim();
}

export default function Viz() {
  // the opening film announces when its first pass is in; the gallery's photos (about 2 MB)
  // then load straight away instead of waiting to be scrolled near, behind the film's frames
  const [warm, setWarm] = useState(() => typeof window !== 'undefined' && !!window.__rnWarm);
  useEffect(() => {
    const on = () => setWarm(true);
    window.addEventListener('rn:warm', on);
    return () => window.removeEventListener('rn:warm', on);
  }, []);
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState(-1);
  const dlg = useRef(null);
  const list = VIZ.filter((it) => cat === 'all' || it.cat === cat);

  useEffect(() => {
    const d = dlg.current;
    if (open >= 0 && d && !d.open) d.showModal();
    if (open < 0 && d?.open) d.close();
  }, [open]);

  const step = (k) => setOpen((o) => (o + k + list.length) % list.length);
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }   // RTL: left moves forward
    if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
  };
  const item = open >= 0 ? list[open] : null;

  return (
    <section className="viz band" id="viz" aria-labelledby="viz-h" data-sp>
      <p className="ghost viz__ghost" aria-hidden="true">הדמיות · אדריכלות · פנים · וידאו</p>
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">הדמיות נבחרות</p>
          <h2 id="viz-h" className="sec-title">כל פרויקט, <span>לפני שהוא קם.</span></h2>
          <p className="sec-lead">הדמיות פנים וחוץ, סרטוני אנימציה וסיורים וירטואליים, לאדריכלים, ליזמים, לשיווק נדל״ן וללקוחות פרטיים.</p>
        </header>

        <div className="filters" role="group" aria-label="סינון לפי סוג">
          {CATS.map(([k, label]) => (
            <button key={k} className={`filter${cat === k ? ' filter--on' : ''}`} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {label}
            </button>
          ))}
        </div>

        <ul className="grid" aria-live="polite">
          {list.map((it, i) => (
            <li key={it.id} className={`tile tile--${it.cat} ${shape(i, list.length)}`} style={{ '--i': i % 6, '--ph': it.ph }} data-sp>
              <button className="tile__btn" data-follow={it.video ? 'צפייה' : 'הגדלה'} onClick={() => setOpen(i)} aria-label={`הגדלה: ${it.alt}`}>
                {it.video ? <Loop it={it} /> : <Shot it={it} warm={warm} />}
                {it.video && <span className="tile__tag">וידאו</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog ref={dlg} className="lightbox" aria-label={item?.alt || 'הדמיה'} onClose={() => setOpen(-1)} onKeyDown={onKey}>
        {item && (item.video ? (
          <video key={item.id} src={src(item)} poster={poster(item)} controls autoPlay={!still()} muted loop playsInline />
        ) : (
          <img key={item.id} src={src(item)} alt={item.alt} />
        ))}
        <p className="lightbox__cap">{item?.alt}</p>
        <div className="lightbox__nav">
          <button className="lb-btn" onClick={() => step(-1)} aria-label="הקודם">→</button>
          <button className="lb-btn" onClick={() => setOpen(-1)} aria-label="סגירה">×</button>
          <button className="lb-btn" onClick={() => step(1)} aria-label="הבא">←</button>
        </div>
      </dialog>
    </section>
  );
}
