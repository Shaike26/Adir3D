import { SERVICES, CONTACT } from '../data.js';
import { ReadAlong } from './Motion.jsx';

const base = import.meta.env.BASE_URL;

export function About() {
  return (
    <section className="about band" id="about" aria-labelledby="about-h" data-sp>
      <p className="ghost about__ghost" aria-hidden="true">אדיר אסייג · עיצוב פנים · הדמיות</p>
      <div className="wrap about__grid">
        <div className="about__media" data-sp>
          <img className="about__img" src={`${base}media/proj/adir.webp`} alt="אדיר אסייג, מעצב פנים, יושב על ספה ורודה" loading="lazy" decoding="async" width="1200" height="1500" />
        </div>
        <div>
          <p className="eyebrow" data-reveal>נעים להכיר</p>
          <h2 id="about-h" className="sec-title">אדיר <span>אסייג.</span></h2>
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
    <footer className="contact band" id="contact" aria-labelledby="contact-h" data-sp>
      <p className="ghost contact__ghost" aria-hidden="true">בואו נדבר · ספרו לי מה בונים · בואו נדבר</p>
      <div className="wrap contact__grid">
        <div>
          <p className="eyebrow">הפרויקט הבא</p>
          <h2 id="contact-h" className="sec-title">ספרו לי <span>מה בונים.</span></h2>
          <p className="sec-lead">כמה מילים על הפרויקט, ונקבע שיחת היכרות.</p>
          <button className="btn btn--gold gem gem--primary" onClick={onBrief}>שליחת בריף בוואטסאפ</button>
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
