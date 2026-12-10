/**
 * Studio Adir Assayag mark (option 07, "the gizmo"): the Hebrew letter א built from the move
 * handles of a 3D program. The long diagonal is an axis with an arrow at each end, the upper arm
 * ends in a round rotate handle (picked out in the site's cyan), the lower arm in a square scale
 * handle, and a dot marks the pivot. Anyone who works in 3D reads the tool; everyone reads the
 * initial. Strokes follow currentColor; the handle accent follows --holo.
 */
export const MARK = {
  axis: 'M18 16 L66 70',
  headA: 'M66 70 l-1.5 -8 l-6.5 5 z',
  headB: 'M18 16 l1.5 8 l6.5 -5 z',
  armUp: 'M50 34 L58 18',
  armDown: 'M34 52 L26 68',
};

export function LogoMark({ className = '', title }) {
  return (
    <svg className={`logo-mark ${className}`} viewBox="0 0 84 84" role={title ? 'img' : undefined}
      aria-label={title} aria-hidden={title ? undefined : 'true'} fill="none" stroke="currentColor"
      strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={MARK.axis} />
      <path d={MARK.headA} fill="currentColor" strokeWidth="1.8" />
      <path d={MARK.headB} fill="currentColor" strokeWidth="1.8" />
      <path d={MARK.armUp} />
      <circle className="logo-mark__rot" cx="60" cy="14" r="4.4" strokeWidth="2.4" />
      <path d={MARK.armDown} />
      <rect x="20.5" y="68" width="8" height="8" strokeWidth="2.4" />
      <circle cx="42" cy="43" r="2.4" fill="currentColor" stroke="none" />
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
