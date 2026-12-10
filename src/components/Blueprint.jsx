import { BP_H, BP_LINES, BP_W } from '../data/blueprint.js';

/**
 * Blueprint reveal (web-effects #12). A line drawing of one of the studio's villas
 * draws itself as the section scrolls past, then the finished render wipes in over
 * it, aligned line for line. No script of its own: useScrollVars gives the section
 * --sp, and CSS turns it into --bp (0 → 1 across the pinned stretch). Lines are
 * drawn by stroke-dashoffset on eight groups, the photo by clip-path.
 * Still state (reduced motion / "stop animations"): the section unpins and shows the
 * finished render.
 */
export default function Blueprint() {
  return (
    <section className="bp" aria-labelledby="bp-h" data-sp>
      <div className="bp__stage">
        <div className="bp__copy">
          <p className="eyebrow">מהקו הראשון להדמיה</p>
          <h2 id="bp-h" className="sec-title">קודם הקווים.<br /><span>אחר כך הבית.</span></h2>
          <p className="bp__body">
            כל הדמיה מתחילה בשרטוט: גבהים, פתחים, קווי מבט. מעליו נבנים החומרים, האור והצל, עד שהבית נראה
            כמו צילום, לפני שהונחה בו אבן אחת.
          </p>
        </div>
        <figure className="bp__sheet">
          <div className="bp__frame">
            <svg className="bp__draw" viewBox={`0 0 ${BP_W} ${BP_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              {BP_LINES.map((g, i) => (
                <g key={i} className="bp__g" style={{ '--i': i }}>
                  {g.map(([x1, y1, x2, y2], j) => (
                    <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} pathLength="1" />
                  ))}
                </g>
              ))}
            </svg>
            <img className="bp__photo" src="./media/viz/v02.webp" width="1400" height="788" loading="lazy" decoding="async"
              alt="הדמיה: וילה לבנה בת שתי קומות עם חזית זכוכית ובריכה ארוכה" />
            <span className="bp__edge" aria-hidden="true" />
            <span className="bp__tag bp__tag--a" aria-hidden="true">שרטוט · 01</span>
            <span className="bp__tag bp__tag--b" aria-hidden="true">הדמיה · 02</span>
          </div>
          <figcaption className="bp__cap">וילה פרטית עם בריכה, מהשרטוט להדמיה הסופית</figcaption>
        </figure>
      </div>
    </section>
  );
}
