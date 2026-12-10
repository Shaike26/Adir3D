import { LogoMark, MARK } from '../components/Logo.jsx';
import { useState } from 'react';
import { useScrollFilm } from './useScrollFilm.js';
import { CHAPTERS, FOOTER, NAV_SHORT } from './chapters.js';

const FRAMES = 240;
const SECTIONS = 5;
const framePath = (i) => `${import.meta.env.BASE_URL}rann/f_${String(i + 1).padStart(4, '0')}.webp`;

/** The cusped-arch rule that sits under every chapter title. */
function Divider() {
  return (
    <div className="rn-divider">
      <svg viewBox="0 0 80 22" aria-hidden="true"><path d="M40 2 C52 2 62 9 62 20 M40 2 C28 2 18 9 18 20 M2 20 H78" /></svg>
    </div>
  );
}

function Preloader({ pct, done }) {
  const y = 160 - (160 * pct) / 100;
  return (
    <div className={`rn-pre${done ? ' rn-pre--done' : ''}`} role="status" aria-live="polite">
      <div className="rn-pre__inner">
        {/* the studio mark, filling with light from the threshold up as the film loads */}
        <svg className="rn-pre__house" viewBox="0 0 64 84" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs><clipPath id="rnFill"><rect x="0" y={y * 84 / 160} width="64" height="84" /></clipPath></defs>
          <g className="rn-pre__outline"><path d={MARK.arch} /><path d={MARK.a} /><path d={MARK.bar} /><path d={MARK.floor} /></g>
          <path className="rn-pre__glow" clipPath="url(#rnFill)" d="M10 78 V32 A22 22 0 0 1 54 32 V78 Z" />
          <g className="rn-pre__solid" clipPath="url(#rnFill)"><path d={MARK.arch} /><path d={MARK.a} /><path d={MARK.bar} /><path d={MARK.floor} /></g>
        </svg>
        <div className="rn-pre__mark">אדיר אסייג</div>
        <div className="rn-pre__pct">{pct}<i>%</i></div>
        <div className="rn-pre__note">מדליקים את הפנסים</div>
      </div>
    </div>
  );
}

function Nav({ stuck, onGo, onBrief }) {
  const [open, setOpen] = useState(false);
  const jump = (i) => { onGo(i); setOpen(false); };
  return (
    <>
      <header className={`rn-nav${stuck ? ' rn-nav--stuck' : ''}`}>
        <nav className="rn-nav__links rn-nav__links--start" aria-label="ראשי">
          <a href="#viz">הדמיות</a>
          <a href="#projects">פרויקטים</a>
        </nav>
        <button className="rn-nav__mark" onClick={() => jump(0)} aria-label="סטודיו אדיר אסייג, לתחילת הסרט">
          <span className="rn-nav__rule" />
          <LogoMark className="rn-nav__logo" />
          <span className="rn-nav__name">אדיר&nbsp;אסייג</span>
          <span className="rn-nav__rule" />
        </button>
        <nav className="rn-nav__links rn-nav__links--end" aria-label="משני">
          <a href="#about">אודות</a>
          <button className="rn-nav__cta gem" onClick={onBrief}>בואו נדבר</button>
        </nav>
        <button className={`rn-nav__burger${open ? ' rn-nav__burger--open' : ''}`} onClick={() => setOpen((v) => !v)}
          aria-label="תפריט" aria-expanded={open} aria-controls="rn-drawer">
          <i /><i />
        </button>
      </header>
      <div id="rn-drawer" className={`rn-drawer${open ? ' rn-drawer--open' : ''}`}>
        {NAV_SHORT.map((l, i) => (
          <button key={l} onClick={() => jump(i)} tabIndex={open ? 0 : -1}>{l}</button>
        ))}
        <span className="rn-drawer__rule" aria-hidden="true" />
        <a href="#viz" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>כל ההדמיות</a>
        <a href="#projects" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>פרויקטים</a>
      </div>
    </>
  );
}

function Rail({ active, onGo }) {
  return (
    <aside className="rn-rail" aria-label="פרקים">
      {CHAPTERS.map((c, i) => (
        <button key={c.n} className={`rn-rail__num${i === active ? ' rn-rail__num--on' : ''}`} onClick={() => onGo(i)}
          aria-label={`פרק ${c.n} · ${NAV_SHORT[i]}`} aria-current={i === active ? 'step' : undefined}>
          {c.n}
        </button>
      ))}
      <span className="rn-rail__track" aria-hidden="true"><i /></span>
    </aside>
  );
}

function Chapter({ data, active, first }) {
  const { side, eyebrow, title, body, scroll } = data;
  const H = first ? 'h1' : 'h2';
  return (
    <section className={`rn-ch rn-ch--${side}${active ? ' rn-ch--in' : ''}`} aria-hidden={!active}>
      <div className="rn-ch__inner">
        <p className="rn-ch__eyebrow">{eyebrow}</p>
        <H className="rn-ch__title">{title.map((l) => <span key={l}>{l}</span>)}</H>
        <Divider />
        <p className="rn-ch__body">{body}</p>
      </div>
      {scroll && <p className="rn-ch__scroll" aria-hidden="true">{scroll}</p>}
    </section>
  );
}

function FooterPanel({ data, active, onGo, onBrief, onNext }) {
  const t = active ? 0 : -1;
  return (
    <section className={`rn-ch rn-ch--footer${active ? ' rn-ch--in' : ''}`} aria-hidden={!active}>
      <div className="rn-ch__inner">
        <p className="rn-ch__eyebrow">{data.eyebrow}</p>
        <h2 className="rn-ch__title">{data.title.map((l) => <span key={l}>{l}</span>)}</h2>
        <Divider />
        <p className="rn-ch__body">{FOOTER.note}</p>
      </div>
      <div className="rn-foot rn-foot--bridge">
        <div className="rn-foot__cta">
          <button className="rn-btn rn-btn--gold gem gem--primary" onClick={onNext} tabIndex={t}>לכל ההדמיות</button>
          <button className="rn-btn rn-btn--ghost gem" onClick={onBrief} tabIndex={t}>בואו נדבר</button>
        </div>
      </div>
    </section>
  );
}

/** The opening film, Rann Mahal style: sticky stage, five chapters, rail; the last chapter hands over to the page below. */
export default function RannHome({ onBrief, onNext }) {
  const { trackRef, canvasRef, loadPct, isReady, section, stuck, goTo } = useScrollFilm({
    frames: FRAMES, sections: SECTIONS, stride: 6, ease: 0.16, framePath,
  });
  // the scrim follows the copy, so the palace stays unobstructed on the other side
  const side = CHAPTERS[section]?.side ?? 'right';

  return (
    <div className="rn" ref={trackRef} data-room="01">
      <Preloader pct={loadPct} done={isReady} />
      <Nav stuck={stuck} onGo={goTo} onBrief={onBrief} />
      {/* sticky, not fixed: the film holds the screen for the length of the track, then the page carries on below */}
      <div className="rn-sticky">
      <div className="rn-stage">
        <canvas ref={canvasRef} className="rn-stage__canvas" role="img"
          aria-label="הדמיה: מעוף מעל ארמון אבן חולית בשקיעה, דרך השער אל חצר המים, האכסדרה והמרפסת." />
        {/* one scrim per side, crossfaded: a gradient can't transition, so swapping one would snap */}
        {['left', 'right', 'footer'].map((k) => (
          <div key={k} className={`rn-stage__scrim rn-stage__scrim--${k}${side === k ? ' is-on' : ''}`} />
        ))}
        <div className="rn-stage__grade" />
        <div className="rn-stage__vignette" />
        <div className="rn-stage__grain" />
      </div>
      {/* the hand-over: the camera walks into the setting sun, the light floods the screen, and as it
          clears your eyes adjust to the first room of the walk */}
      <div className="rn-sun" aria-hidden="true" />
      <div className="rn-portal" aria-hidden="true"><img src="./media/viz/v17.webp" alt="" width="1400" height="788" decoding="async" /></div>
      <Rail active={section} onGo={goTo} />
      <div className="rn-copy">
        {CHAPTERS.map((c, i) =>
          c.side === 'footer'
            ? <FooterPanel key={c.n} data={c} active={section === i} onGo={goTo} onBrief={onBrief} onNext={onNext} />
            : <Chapter key={c.n} data={c} active={section === i} first={i === 0} />
        )}
      </div>
      </div>
    </div>
  );
}
