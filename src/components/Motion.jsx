import { Fragment, useEffect, useRef } from 'react';

const still = () =>
  document.documentElement.classList.contains('a11y-still') ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fades [data-reveal] elements up as they enter (ease-out, short stagger).
 *  Content is visible without JavaScript: the hidden start state only applies under html.js. */
export function useReveal(key) {
  useEffect(() => {
    document.documentElement.classList.add('js');
    const els = [...document.querySelectorAll('[data-reveal]:not(.is-in)')];
    if (still() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [key]);
}

/**
 * Scroll-linked progress for [data-sp] elements: --sp runs 0→1 while the
 * element crosses the viewport (bottom edge in → top edge out), --spe runs
 * 0→1 over its entrance (top edge from 100% to 55% of the screen). CSS turns
 * them into parallax, clip reveals and ghost-type drift using transform,
 * opacity and clip-path only. Reduced motion pins them to a finished still.
 */
export function useScrollVars(key) {
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-sp]')];
    const set = (e, sp, spe) => { e.style.setProperty('--sp', sp.toFixed(3)); e.style.setProperty('--spe', spe.toFixed(3)); };
    if (still()) { els.forEach((e) => set(e, 0.5, 1)); return; }
    let raf = 0;
    const last = new Map();
    // Positions are measured once (and again when the page's size changes), so scrolling
    // only does arithmetic on scrollY: no layout read on every frame.
    let pos = [];
    const measure = () => {
      const y = window.scrollY;
      pos = els.map((e) => { const r = e.getBoundingClientRect(); return { top: r.top + y, h: r.height }; });
    };
    const run = () => {
      raf = 0;
      const vh = window.innerHeight, y = window.scrollY;
      els.forEach((e, i) => {
        const top = pos[i].top - y, h = pos[i].h;
        if (top + h < -vh || top > vh * 2) return;
        const sp = Math.min(1, Math.max(0, (vh - top) / (vh + h)));
        const spe = Math.min(1, Math.max(0, (vh - top) / (vh * 0.45)));
        const k = sp.toFixed(3) + spe.toFixed(3);
        if (last.get(e) === k) return;
        last.set(e, k);
        set(e, sp, spe);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    const remeasure = () => { measure(); on(); };
    measure(); run();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(remeasure) : null;
    ro?.observe(document.body);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', remeasure);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', remeasure); ro?.disconnect(); cancelAnimationFrame(raf); };
  }, [key]);
}

/**
 * Follow text (web-effects #8, cursor variant): a small pill that trails the
 * pointer over elements marked data-follow ("לפרויקט", "הגדלה"). Fine pointer
 * only; it never replaces the real link text or the focus ring.
 */
export function FollowLabel() {
  const el = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      if (el.current) el.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -140%)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      const t = e.target.closest && e.target.closest('[data-follow]');
      const label = t && !still() ? t.getAttribute('data-follow') : '';
      x = e.clientX; y = e.clientY;
      if (label) {
        if (!on) { cx = x; cy = y; }
        el.current.textContent = label;
        el.current.classList.add('follow--on');
        on = true;
      } else if (on) { el.current.classList.remove('follow--on'); on = false; }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={el} className="follow" aria-hidden="true" />;
}

/** Lets Gemini-ring buttons spin only while they are on screen. The ring is an
 *  animated angle property, restyled on the main thread every frame, so an off-screen
 *  spinner was costing the page work even when nothing moved. */
export function useGemLive() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.gem').forEach((e) => e.classList.add('gem--live'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('gem--live', e.isIntersecting));
    });
    const seen = new WeakSet();
    const scan = () => document.querySelectorAll('.gem').forEach((e) => {
      if (!seen.has(e)) { seen.add(e); io.observe(e); }
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

/** Read-along text: each word lights up in turn as the paragraph scrolls through the
 *  viewport. The paragraph carries data-sp; CSS maps --sp to a reading position and
 *  every word's opacity from it, so there is no script per word. Screen readers get
 *  the sentence unchanged (the words are plain inline spans). */
export function ReadAlong({ as: Tag = 'p', className = '', children }) {
  const words = String(children).split(/\s+/).filter(Boolean);
  return (
    <Tag className={`read ${className}`} data-sp style={{ '--n': words.length }}>
      {words.map((w, i) => (
        <span key={i} className="read__w" style={{ '--w': i }}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      ))}
    </Tag>
  );
}

/** Kinetic heading: every word rises out of its own mask in turn as the nearest [data-sp]
 *  ancestor enters (--spe). lines: [[text, gold?], ...]; each entry is one line. */
export function KineticTitle({ id, className = 'sec-title', lines }) {
  let k = 0;
  return (
    <h2 id={id} className={`${className} kt`}>
      {lines.map(([text, gold], li) => (
        <span key={li} className={`kt__line${gold ? ' kt__line--gold' : ''}`}>
          {text.split(' ').map((w, wi, all) => (
            <Fragment key={wi}>
              <span className="kt__w"><span className="kt__in" style={{ '--k': k++ }}>{w}</span></span>
              {wi < all.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </span>
      ))}
    </h2>
  );
}
