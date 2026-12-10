import { SERVICES, CONTACT } from '../data.js';
import { KineticTitle, ReadAlong } from './Motion.jsx';

const base = import.meta.env.BASE_URL;

export function About() {
  return (
    <section className="about band" id="about" aria-labelledby="about-h" data-sp data-room="05">
      <p className="ghost about__ghost" aria-hidden="true">אדיר אסייג · עיצוב פנים · הדמיות</p>
      <div className="wrap about__grid">
        <div className="about__figure" data-sp>
          <span className="about__frame" aria-hidden="true" />
          <span className="about__lamp" aria-hidden="true"><i /><b /></span>
          <div className="about__media">
            <img className="about__img" src={`${base}media/proj/adir.webp`} alt="אדיר אסייג, מעצב פנים, יושב על ספה ורודה" loading="lazy" decoding="async" width="1200" height="1500" />
            <span className="about__dark" aria-hidden="true" />
            <span className="about__beam" aria-hidden="true" />
          </div>
          <span className="about__tag" aria-hidden="true">סטודיו · מאז 2019</span>
        </div>
        <div>
          <p className="eyebrow eyebrow--rule">נעים להכיר</p>
          <KineticTitle id="about-h" lines={[['אדיר'], ['אסייג.', true]]} />
          <ReadAlong className="sec-lead">
            {'מעצב פנים שמתכנן חללים מתוך הבנה של האנשים שחיים ועובדים בהם. הקים את הסטודיו ב־2019, בסמסטר האחרון ללימודי עיצוב פנים ב־HIT חולון, והתחיל את דרכו בהדמיות אדריכליות. היום הוא משלב תכנון מדויק עם הצגה ויזואלית חזקה.'}
          </ReadAlong>
          <ul className="services" data-sp>
            {SERVICES.map(([h, t], i) => (
              <li key={h} data-reveal style={{ '--i': i }}><h3>{h}</h3><p>{t}</p></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Contact({ onBrief }) {
  return (
    <footer className="contact band" id="contact" aria-labelledby="contact-h" data-sp data-room="06">
      <p className="ghost contact__ghost" aria-hidden="true">בואו נדבר · ספרו לי מה בונים · בואו נדבר</p>
      <span className="contact__glow" aria-hidden="true" />
      <div className="wrap contact__grid">
        <div className="contact__main">
          <svg className="contact__door" viewBox="0 0 400 640" aria-hidden="true">
            <path className="contact__arch" d="M20 640 V230 A180 180 0 0 1 380 230 V640" pathLength="1" />
            <path className="contact__arch contact__arch--in" d="M44 640 V236 A156 156 0 0 1 356 236 V640" pathLength="1" />
          </svg>
          <p className="eyebrow eyebrow--rule">הפרויקט הבא</p>
          <KineticTitle id="contact-h" className="sec-title contact__title" lines={[['ספרו לי'], ['מה בונים.', true]]} />
          <p className="sec-lead contact__lead">כמה מילים על הפרויקט, ונקבע שיחת היכרות.</p>
          <div className="contact__cta"><button className="btn btn--gold gem gem--primary" onClick={onBrief}>שליחת בריף בוואטסאפ</button></div>
        </div>
        <ul className="routes" data-sp>
          <li style={{ '--i': 0 }}><span>טלפון</span><a href={`tel:${CONTACT.tel}`}><bdi dir="ltr">{CONTACT.phone}</bdi></a></li>
          <li style={{ '--i': 1 }}><span>וואטסאפ</span><a href={`https://wa.me/${CONTACT.wa}`} target="_blank" rel="noopener noreferrer">שליחת הודעה</a></li>
          <li style={{ '--i': 2 }}><span>אינסטגרם</span><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">@{CONTACT.instagram}</bdi></a></li>
        </ul>
      </div>
      <div className="wrap foot__base">
        <span>© סטודיו אדיר אסייג · עיצוב פנים והדמיות</span>
        <span className="credit">עוצב על ידי <a href="https://shai-designs.app" target="_blank" rel="noopener">Shai-designs.app</a></span>
      </div>
    </footer>
  );
}
