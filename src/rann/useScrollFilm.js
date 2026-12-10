import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Rann Mahal's scroll-film hook, adapted:
 * - progress comes from a tall track element, so the film can live on one
 *   route of a small site instead of owning the whole body;
 * - frames are decoded before first use and the playhead blends between two
 *   neighbouring frames (from the House prompt and the main version);
 * - phones take every second frame of the same set.
 * Loading is still Rann Mahal's two passes: every `stride`-th frame first so
 * the whole arc is scrubbable early, then the gaps nearest the playhead.
 */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const still = () =>
  document.documentElement.classList.contains('a11y-still') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useScrollFilm({ frames, sections, stride = 6, ease = 0.16, framePath }) {
  const step = 1; // Rann Mahal loads every frame on every screen
  const count = Math.ceil(frames / step);

  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const images = useRef(new Array(count));
  const ready = useRef(new Array(count).fill(false));
  const shown = useRef(-1);
  const target = useRef(0);
  const current = useRef(0);
  const raf = useRef(null);
  const revealed = useRef(false);
  const booted = useRef(false);

  const [loadPct, setLoadPct] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [section, setSection] = useState(0);
  const [progress, setProgress] = useState(0);

  const nearest = useCallback((i) => {
    i = clamp(i, 0, count - 1);
    if (ready.current[i]) return i;
    for (let d = 1; d < count; d++) {
      if (i - d >= 0 && ready.current[i - d]) return i - d;
      if (i + d < count && ready.current[i + d]) return i + d;
    }
    return -1;
  }, [count]);

  // Rann Mahal's paint, as written: one whole frame, the nearest decoded one to the
  // playhead. (Blending two neighbours read as ghosting in motion.)
  const paint = useCallback((f) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const idx = nearest(Math.round(f));
    if (idx < 0 || idx === shown.current) return;
    const img = images.current[idx];
    if (!img) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.imageSmoothingQuality = 'medium';
    const cw = canvas.width, ch = canvas.height;
    const ir = img.naturalWidth / img.naturalHeight; // cover-fit
    let dw, dh;
    if (cw / ch > ir) { dw = cw; dh = cw / ir; } else { dh = ch; dw = ch * ir; }
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    shown.current = idx;
  }, [nearest]);

  const sizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25); // 1280px frames gain nothing above this; a 2× retina canvas drew 2.5× the pixels twice a frame (House)
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    shown.current = -1;
    paint(current.current);
  }, [paint]);

  const tick = useCallback(() => {
    const diff = target.current - current.current;
    if (Math.abs(diff) < 0.05 || still()) { current.current = target.current; raf.current = null; }
    else { current.current += diff * ease; raf.current = requestAnimationFrame(tick); }
    paint(current.current);
  }, [ease, paint]);

  const measure = () => {
    const el = trackRef.current;
    if (!el) return { top: 0, max: 1 };
    const top = el.getBoundingClientRect().top + window.scrollY;
    return { top, max: Math.max(1, el.offsetHeight - window.innerHeight) };
  };

  const onScroll = useCallback(() => {
    if (!revealed.current || !trackRef.current) return;
    const { top, max } = measure();
    const p = clamp((window.scrollY - top) / max, 0, 1);
    target.current = p * (count - 1);
    setProgress(p);
    trackRef.current.style.setProperty('--rn-p', p.toFixed(4)); // drives the hand-over to the page below
    setSection(clamp(Math.floor(p * sections), 0, sections - 1));
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, [count, sections, tick]);

  const goTo = useCallback((i) => {
    const { top, max } = measure();
    const p = clamp((i + 0.38) / sections, 0, 1);
    window.scrollTo({ top: top + max * p, behavior: still() ? 'auto' : 'smooth' });
  }, [sections]);

  /* boot */
  useEffect(() => {
    if (booted.current) return; // survive StrictMode's double-invoke
    booted.current = true;
    const load = (i) => new Promise((res) => {
      if (images.current[i]) return res();
      const img = new Image();
      img.decoding = 'async';
      const done = () => { images.current[i] = img; ready.current[i] = true; res(); };
      img.src = framePath(Math.min(i * step, frames - 1));
      img.decode().then(done).catch(() => { if (img.complete && img.naturalWidth) done(); else { img.onload = done; img.onerror = () => res(); } });
    });
    (async () => {
      const priority = [];
      for (let i = 0; i < count; i += stride) priority.push(i);
      if (priority[priority.length - 1] !== count - 1) priority.push(count - 1);
      let done = 0;
      await Promise.all(priority.map((i) => load(i).then(() => setLoadPct(Math.round((++done / priority.length) * 100)))));
      revealed.current = true;
      paint(0);
      setIsReady(true);
      onScroll();
      window.__rnWarm = true;
      window.dispatchEvent(new Event('rn:warm'));
      // background pass: fill the gaps, nearest to the playhead first
      const have = new Set(priority);
      const rest = [];
      for (let i = 0; i < count; i++) if (!have.has(i)) rest.push(i);
      rest.sort((a, b) => Math.abs(a - current.current) - Math.abs(b - current.current));
      let cursor = 0;
      await Promise.all(Array.from({ length: 3 }, async () => { while (cursor < rest.length) await load(rest[cursor++]); }));
      shown.current = -1;
      paint(current.current);
    })();
  }, [count, frames, step, stride, framePath, paint, onScroll]);

  /* wire up */
  useEffect(() => {
    const onResize = () => { sizeCanvas(); onScroll(); };
    const onOrient = () => setTimeout(sizeCanvas, 260);
    sizeCanvas();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, [sizeCanvas, onScroll]);

  return { trackRef, canvasRef, loadPct, isReady, section, progress, goTo };
}
