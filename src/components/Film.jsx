import { useCallback, useEffect, useRef, useState } from 'react';
import { FILM } from '../data.js';
import Divider from './Divider.jsx';

/**
 * Opening fly-through: one of Adir's own animations, scrubbed by scroll.
 * Structure from Scrolltide's "House" (a tall section with a sticky canvas,
 * progress measured from the section itself so normal sections can follow);
 * loading from "Rann Mahal" (every 6th frame first so the whole film is
 * scrubbable early, then the gaps, nearest to the playhead first).
 */
const PORTRAIT = typeof window !== 'undefined' && window.innerHeight > window.innerWidth && window.innerWidth < 900;
// One frame set for every screen; phones take every second frame to halve the download.
const STEP = PORTRAIT ? 2 : 1;
const COUNT = Math.ceil(FILM.frames / STEP);
const path = (i) => `${import.meta.env.BASE_URL}film/f_${String(Math.min(i * STEP, FILM.frames - 1) + 1).padStart(4, '0')}.webp`;
const still = () =>
  document.documentElement.classList.contains('a11y-still') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export default function Film({ onNext }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const imgs = useRef(new Array(COUNT));
  const ready = useRef(new Array(COUNT).fill(false));
  const shown = useRef(-1);
  const target = useRef(0);
  const cur = useRef(0);
  const raf = useRef(null);
  const live = useRef(false);
  const booted = useRef(false);
  const [pct, setPct] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [mid, setMid] = useState(false);

  const nearest = useCallback((i) => {
    i = clamp(i, 0, COUNT - 1);
    if (ready.current[i]) return i;
    for (let d = 1; d < COUNT; d++) {
      if (i - d >= 0 && ready.current[i - d]) return i - d;
      if (i + d < COUNT && ready.current[i + d]) return i + d;
    }
    return -1;
  }, []);

  /* Draws the playhead between two decoded frames, cross-blending by its
     fractional part, so slow scrolling glides instead of stepping. */
  const paint = useCallback((f) => {
    const c = canvas.current;
    if (!c) return;
    if (Math.abs(f - shown.current) < 0.01) return;
    const i0 = nearest(Math.floor(f));
    if (i0 < 0) return;
    const ctx = c.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'medium';
    const cw = c.width, ch = c.height;
    const draw = (img) => {
      const ir = img.naturalWidth / img.naturalHeight;
      let dw, dh;
      if (cw / ch > ir) { dw = cw; dh = cw / ir; } else { dh = ch; dw = ch * ir; }
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };
    ctx.globalAlpha = 1;
    draw(imgs.current[i0]);
    const t = f - Math.floor(f);
    const i1 = Math.floor(f) + 1;
    if (t > 0.04 && i1 < COUNT && ready.current[i1] && i0 === Math.floor(f)) {
      ctx.globalAlpha = t;
      draw(imgs.current[i1]);
      ctx.globalAlpha = 1;
    }
    shown.current = f;
  }, [nearest]);

  const size = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25); // photographic frames gain little above this (House)
    c.width = Math.round(window.innerWidth * dpr);
    c.height = Math.round(window.innerHeight * dpr);
    shown.current = -1;
    paint(cur.current);
  }, [paint]);

  const tick = useCallback(() => {
    const diff = target.current - cur.current;
    if (Math.abs(diff) < 0.01 || still()) { cur.current = target.current; raf.current = null; }
    else { cur.current += diff * 0.14; raf.current = requestAnimationFrame(tick); } // weighted, close to Rann Mahal's 0.16
    paint(cur.current);
  }, [paint]);

  const onScroll = useCallback(() => {
    const s = section.current;
    if (!s || !live.current) return;
    const r = s.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    target.current = p * (COUNT - 1);
    const f = p * (FILM.frames - 1); // chapter timing is written in full-set frame numbers
    const k = FILM.chapters.findIndex((c) => f >= c.from && f <= c.to);
    setChapter(k);
    setMid(Math.abs(f - FILM.stepInside) < 12);
    s.style.setProperty('--film-p', p.toFixed(4));
    // the last stretch overlaps the gallery, which slides over as the stage eases back
    const overlap = (window.innerHeight * 0.4) / total;
    s.style.setProperty('--film-exit', clamp((p - (1 - overlap)) / overlap, 0, 1).toFixed(4));
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const load = (i) => new Promise((res) => {
      if (imgs.current[i]) return res();
      const img = new Image();
      img.decoding = 'async';
      const done = () => { imgs.current[i] = img; ready.current[i] = true; res(); };
      img.src = path(i);
      // decode before first use so a half-decoded frame never stalls a scrub (House)
      img.decode().then(done).catch(() => { if (img.complete && img.naturalWidth) done(); else { img.onload = done; img.onerror = () => res(); } });
    });
    (async () => {
      const first = [];
      for (let i = 0; i < COUNT; i += 6) first.push(i);
      if (first[first.length - 1] !== COUNT - 1) first.push(COUNT - 1);
      let done = 0;
      await Promise.all(first.map((i) => load(i).then(() => setPct(Math.round((++done / first.length) * 100)))));
      live.current = true;
      paint(0);
      setIsReady(true);
      onScroll();
      const have = new Set(first);
      const rest = [];
      for (let i = 0; i < COUNT; i++) if (!have.has(i)) rest.push(i);
      rest.sort((a, b) => Math.abs(a - cur.current) - Math.abs(b - cur.current));
      let n = 0;
      await Promise.all(Array.from({ length: 6 }, async () => { while (n < rest.length) await load(rest[n++]); }));
      shown.current = -1;
      paint(cur.current);
    })();
  }, [paint, onScroll]);

  useEffect(() => {
    const onResize = () => { size(); onScroll(); };
    size();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [size, onScroll]);

  const side = FILM.chapters[chapter]?.side ?? 'none';

  return (
    <div ref={section} className="film" id="top">
      <section className="film__stage" aria-label="סיור גלילה בהדמיית וילה">
        <div className={`film__pre${isReady ? ' film__pre--done' : ''}`} role="status" aria-live="polite">
          <span className="film__pre-mark">אדיר אסייג</span>
          <span className="film__pre-bar"><i style={{ width: `${pct}%` }} /></span>
          <span className="film__pre-note">מכינים את ההדמיה · {pct}%</span>
        </div>
        <canvas ref={canvas} className="film__canvas" role="img"
          aria-label="הדמיה של וילה: סיבוב סביב החזית והבריכה, חיפוי העץ, ואז פנימה אל המטבח והסלון." />
        <div className={`film__scrim film__scrim--${side}`} />
        <div className="film__grade" />

        <div className="film__copy">
          {FILM.chapters.map((c, i) => (
            <div key={i} className={`ch ch--${c.side}${chapter === i ? ' ch--in' : ''}`} aria-hidden={chapter !== i}>
              <div className="ch__inner">
                <p className="ch__eyebrow">{c.eyebrow}</p>
                {i === 0 ? (
                  <h1 className="ch__title">{c.title.map((l) => <span key={l}>{l}</span>)}</h1>
                ) : (
                  <h2 className="ch__title">{c.title.map((l) => <span key={l}>{l}</span>)}</h2>
                )}
                <Divider />
                <p className="ch__body">{c.body}</p>
                {c.cta && (
                  <button className="btn btn--gold gem gem--primary ch__cta" onClick={onNext} tabIndex={chapter === i ? 0 : -1}>
                    לכל ההדמיות
                  </button>
                )}
              </div>
              {c.scroll && <p className="ch__scroll" aria-hidden="true">{c.scroll}</p>}
            </div>
          ))}
          <p className={`film__mid${mid ? ' film__mid--on' : ''}`} aria-hidden="true">נכנסים פנימה</p>
        </div>
        <div className="film__progress" aria-hidden="true"><i /></div>
      </section>
    </div>
  );
}
