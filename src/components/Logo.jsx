/**
 * Studio Adir Assayag mark: an arched doorway with a perspective "A" inside it. The A's legs are
 * the floor lines of a room running to one vanishing point at the top of the arch, its crossbar is
 * the horizon line: interior design (the doorway) and visualisation (the perspective) in one figure.
 * Drawn in strokes so it can sit on any colour; stroke follows currentColor.
 */
export const MARK = {
  arch: 'M10 78 V32 A22 22 0 0 1 54 32 V78',
  a: 'M32 10 L17 78 M32 10 L47 78',
  bar: 'M22.6 54 H41.4',
  floor: 'M4 78 H60',
};

export function LogoMark({ className = '', title }) {
  return (
    <svg className={`logo-mark ${className}`} viewBox="0 0 64 84" role={title ? 'img' : undefined}
      aria-label={title} aria-hidden={title ? undefined : 'true'} fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={MARK.arch} />
      <path d={MARK.a} strokeWidth="1.6" />
      <path d={MARK.bar} strokeWidth="1.6" />
      <path d={MARK.floor} />
    </svg>
  );
}

/** Mark + name (+ optional line), for the bars and the footer. */
export function Logo({ sub, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <LogoMark />
      <span className="logo__type">
        <span className="logo__name">אדיר&nbsp;אסייג</span>
        {sub && <span className="logo__sub">{sub}</span>}
      </span>
    </span>
  );
}
