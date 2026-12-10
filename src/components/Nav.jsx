import { LogoMark } from './Logo.jsx';
import { useEffect, useState } from 'react';

const LINKS = [['#viz', 'הדמיות'], ['#projects', 'פרויקטים'], ['#about', 'אודות']];
// links to home sections also work from a project page: App reads the hash and scrolls

export default function Nav({ onBrief }) {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const on = () => setStuck(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <>
      <header className={`nav${stuck ? ' nav--stuck' : ''}`}>
        <a className="nav__mark" href="#top" aria-label="סטודיו אדיר אסייג, לראש העמוד">
          <LogoMark className="nav__logo" />
          <span className="nav__type"><span className="nav__name">אדיר אסייג</span>
          <span className="nav__sub">עיצוב פנים והדמיות</span></span>
        </a>
        <nav className="nav__links" aria-label="ראשי">
          {LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
          <button className="nav__cta gem" onClick={onBrief}>בואו נדבר</button>
        </nav>
        <button className={`nav__burger${open ? ' nav__burger--open' : ''}`} onClick={() => setOpen((v) => !v)}
          aria-label="תפריט" aria-expanded={open} aria-controls="drawer">
          <i /><i />
        </button>
      </header>
      <div id="drawer" className={`drawer${open ? ' drawer--open' : ''}`}>
        {LINKS.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>{l}</a>)}
        <button onClick={() => { setOpen(false); onBrief(); }} tabIndex={open ? 0 : -1}>בואו נדבר</button>
      </div>
    </>
  );
}
