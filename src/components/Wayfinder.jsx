import { useEffect, useState } from 'react';

const ROOMS = [
  ['01', 'הכניסה'], ['02', 'מסדרון הגלריה'], ['03', 'חדר התוכניות'],
  ['04', 'החללים'], ['05', 'הסטודיו'], ['06', 'הדלת'],
];

/** The walk's floor plan: a small fixed plan of the six rooms, the one you are in lit.
 *  It appears once you are through the film's doorway; each room is a link to it. */
export default function Wayfinder() {
  const [room, setRoom] = useState('01');
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-room]')];
    if (!('IntersectionObserver' in window) || !els.length) return;
    // a room counts as entered when it covers the middle line of the screen
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setRoom(e.target.dataset.room); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  const go = (n) => {
    const el = document.querySelector(`[data-room="${n}"]`);
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-still');
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (n === '01' ? 0 : 2), behavior: still ? 'auto' : 'smooth' });
  };
  const cur = ROOMS.find((r) => r[0] === room);
  return (
    <nav className={`way${room !== '01' ? ' way--on' : ''}`} aria-label="מפת הסיור">
      <p className="way__now" aria-live="polite"><bdi dir="ltr">{cur?.[0]}</bdi> · {cur?.[1]}</p>
      <ol className="way__plan">
        {ROOMS.map(([n, label]) => (
          <li key={n}><button className={`way__room${n === room ? ' is-here' : ''}${n < room ? ' is-past' : ''}`} onClick={() => go(n)} aria-current={n === room ? 'location' : undefined} aria-label={`${n} ${label}`} /></li>
        ))}
      </ol>
    </nav>
  );
}
