import { BP_GROUPS, BP_H, BP_W } from '../data/blueprint.js';

const AXES = [[303, 'א'], [600, 'ב'], [863, 'ג'], [1153, 'ד'], [1345, 'ה']];
const LEVELS = [[155, 'גג'], [365, 'קומה א׳'], [497, 'קרקע']];

/**
 * Blueprint reveal (web-effects #12). A real blueprint sheet: blue paper, white linework traced by
 * hand from the villa render (outline, openings, pergola slats, mullions, paving, hidden lines),
 * structural axes with bubbles, level marks and a title block. It draws itself in passes as the
 * section scrolls, then the finished render wipes in over it, aligned line for line.
 * No script of its own: useScrollVars gives the section --sp and CSS turns it into --bp (0 → 1
 * across the pinned stretch); lines draw by stroke-dashoffset per pass, the photo by clip-path.
 * Still state (reduced motion / "stop animations"): the section unpins and shows the render.
 */
export default function Blueprint() {
  return (
    <section className="bp" aria-labelledby="bp-h" data-sp data-room="03">
      <div className="bp__stage">
        <div className="bp__copy">
          <p className="eyebrow">מהקו הראשון להדמיה</p>
          <h2 id="bp-h" className="sec-title">קודם הקווים.<br /><span>אחר כך הבית.</span></h2>
          <p className="bp__body">
            כל הדמיה מתחילה בשרטוט: צירים, מפלסים, פתחים, קווי מבט. מעליו נבנים החומרים, האור והצל,
            עד שהבית נראה כמו צילום, לפני שהונחה בו אבן אחת.
          </p>
        </div>
        <figure className="bp__sheet">
          <div className="bp__frame">
            <svg className="bp__draw" viewBox={`0 0 ${BP_W} ${BP_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              {BP_GROUPS.map((g, i) => (
                <g key={i} className={`bp__g bp__g--${g.w}`} style={{ '--i': i }}>
                  {g.l.map(([x1, y1, x2, y2], j) => {
                    // real lengths, not pathLength: Safari ignores pathLength for dashes, which
                    // turned every line into scattered dots on iPhone
                    const len = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) + 2;
                    const dashed = g.w === 'd' ? '9 7' : g.w === 'ax' ? '42 10 6 10' : `${len} ${len}`;
                    return <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed} style={{ '--len': len }} />;
                  })}
                </g>
              ))}
              <g className="bp__notes">
                {AXES.map(([x, t]) => (
                  <g key={x}>
                    <circle cx={x} cy={688} r="15" />
                    <text x={x} y={694} textAnchor="middle">{t}</text>
                  </g>
                ))}
                {LEVELS.map(([y, t]) => (
                  <g key={y}>
                    <line x1="190" y1={y} x2="292" y2={y} className="bp__lvl" />
                    <path d={`M268 ${y} l8 -12 h-16 z`} />
                    <text x="182" y={y + 5} textAnchor="end">{t}</text>
                  </g>
                ))}
              </g>
            </svg>
            <span className="bp__border" aria-hidden="true" />
            <div className="bp__title" aria-hidden="true">
              <b>סטודיו אדיר אסייג</b>
              <span>וילה פרטית · פרספקטיבה מכיוון הבריכה</span>
              <span>גיליון 01 · שרטוט קו</span>
            </div>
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
