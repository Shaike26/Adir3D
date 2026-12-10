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

const GAP = 520;          // depth between two photos along the corridor, in px of 3D space
const SPAN = 0.34;        // screens of scroll per photo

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
  const H = +(1.6 + list.length * SPAN).toFixed(2);       // section height in screens (pinned corridor)
  const travel = (list.length + 1.2) * GAP;               // how far the camera walks

  return (
    <section className="viz cor" id="viz" aria-labelledby="viz-h" data-sp data-room="02"
      style={{ '--H': H, '--travel': travel }}>
      <div className="cor__stage">
        {/* the room seen through the film's doorway: full screen at first, then the far end of the corridor */}
        <div className="cor__entry" aria-hidden="true"><img src={`${base}media/viz/v17.webp`} alt="" width="1400" height="788" /></div>
        <div className="cor__scene">
          {/* a drafting perspective of the corridor: floor, ceiling and wall lines meeting at the vanishing point.
              Flat SVG, drawn once: long 3D planes were huge textures that dropped frames */}
          <svg className="cor__lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true"><line x1="720" y1="432" x2="0" y2="900" /><line x1="720" y1="432" x2="0" y2="0" /><line x1="720" y1="432" x2="200" y2="900" /><line x1="720" y1="432" x2="200" y2="0" /><line x1="720" y1="432" x2="420" y2="900" /><line x1="720" y1="432" x2="420" y2="0" /><line x1="720" y1="432" x2="1020" y2="900" /><line x1="720" y1="432" x2="1020" y2="0" /><line x1="720" y1="432" x2="1240" y2="900" /><line x1="720" y1="432" x2="1240" y2="0" /><line x1="720" y1="432" x2="1440" y2="900" /><line x1="720" y1="432" x2="1440" y2="0" /><line x1="677" y1="460" x2="763" y2="460" /><line x1="677" y1="406" x2="763" y2="406" /><line x1="634" y1="488" x2="806" y2="488" /><line x1="634" y1="380" x2="806" y2="380" /><line x1="576" y1="526" x2="864" y2="526" /><line x1="576" y1="346" x2="864" y2="346" /><line x1="497" y1="577" x2="943" y2="577" /><line x1="497" y1="298" x2="943" y2="298" /><line x1="389" y1="647" x2="1051" y2="647" /><line x1="389" y1="233" x2="1051" y2="233" /><line x1="245" y1="741" x2="1195" y2="741" /><line x1="245" y1="147" x2="1195" y2="147" /><line x1="58" y1="863" x2="1382" y2="863" /><line x1="58" y1="35" x2="1382" y2="35" /><line x1="634" y1="380" x2="634" y2="488" /><line x1="806" y1="380" x2="806" y2="488" /><line x1="576" y1="346" x2="576" y2="526" /><line x1="864" y1="346" x2="864" y2="526" /><line x1="497" y1="298" x2="497" y2="577" /><line x1="943" y1="298" x2="943" y2="577" /><line x1="389" y1="233" x2="389" y2="647" /><line x1="1051" y1="233" x2="1051" y2="647" /><line x1="245" y1="147" x2="245" y2="741" /><line x1="1195" y1="147" x2="1195" y2="741" /><line x1="58" y1="35" x2="58" y2="863" /><line x1="1382" y1="35" x2="1382" y2="863" /></svg>
          <div className="cor__world">
            <ul className="cor__list" aria-live="polite">
              {list.map((it, i) => (
                <li key={it.id} className={`cor__item tile--${it.cat}`}
                  style={{ '--z': (i + 1) * GAP, '--side': i % 2 ? 1 : -1, '--dy': [(-4), 3, (-1), 5, (-6), 1][i % 6], '--ph': it.ph }}>
                  <button className="cor__btn" data-follow={it.video ? 'צפייה' : 'הגדלה'} onClick={() => setOpen(i)} aria-label={`הגדלה: ${it.alt}`}>
                    {it.video
                      ? <img src={poster(it)} alt={it.alt} loading={warm ? 'eager' : 'lazy'} decoding="async" width="1280" height="720" />
                      : <Shot it={it} warm={warm} />}
                    {it.video && <span className="tile__tag">וידאו</span>}
                    <span className="cor__no" aria-hidden="true"><bdi dir="ltr">{String(i + 1).padStart(2, '0')}</bdi></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <span className="cor__fog" aria-hidden="true" />
        </div>
        <header className="cor__head">
          <p className="eyebrow">הדמיות נבחרות · מסדרון הגלריה</p>
          <h2 id="viz-h" className="sec-title">כל פרויקט, <span>לפני שהוא קם.</span></h2>
          <p className="sec-lead">הדמיות פנים וחוץ, סרטוני אנימציה וסיורים וירטואליים, לאדריכלים, ליזמים, לשיווק נדל״ן וללקוחות פרטיים.</p>
        </header>
        <div className="filters cor__filters" role="group" aria-label="סינון לפי סוג">
          {CATS.map(([k, label]) => (
            <button key={k} className={`filter${cat === k ? ' filter--on' : ''}`} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="cor__meter" aria-hidden="true"><i /><span>{list.length} הדמיות</span></div>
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
