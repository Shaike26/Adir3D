import { SERVICES, CONTACT } from '../data.js';
import { KineticTitle, ReadAlong } from './Motion.jsx';
import { Logo } from './Logo.jsx';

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
          <span className="contact__door" aria-hidden="true" />
          <p className="eyebrow eyebrow--rule">הפרויקט הבא</p>
          <KineticTitle id="contact-h" className="sec-title contact__title" lines={[['ספרו לי'], ['מה בונים.', true]]} />
          <p className="sec-lead contact__lead">כמה מילים על הפרויקט, ונקבע שיחת היכרות.</p>
          <div className="contact__cta"><button className="btn btn--gold gem gem--primary" onClick={onBrief}>שליחת בריף בוואטסאפ</button></div>
        </div>
        <ul className="routes" data-sp>
          <li style={{ '--i': 0 }}><span>טלפון</span><a href={`tel:${CONTACT.tel}`}><bdi dir="ltr">{CONTACT.phone}</bdi></a></li>
          <li style={{ '--i': 1 }}><span>וואטסאפ</span><a href={`https://wa.me/${CONTACT.wa}`} target="_blank" rel="noopener noreferrer">שליחת הודעה</a></li>
          <li style={{ '--i': 2 }}><span>אינסטגרם</span><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">@{CONTACT.instagram}</bdi></a></li>
          <li style={{ '--i': 3 }}><span>מייל</span><a href={`mailto:${CONTACT.email}`}><bdi dir="ltr">{CONTACT.email}</bdi></a></li>
        </ul>
      </div>
      <div className="wrap foot__base">
        <Logo className="foot__logo" sub="עיצוב פנים והדמיות" />
        <ul className="socials" aria-label="רשתות ודרכי קשר">
          <li><a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener noreferrer" aria-label="אינסטגרם">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" className="fill" /></svg></a></li>
          <li><a href={`https://wa.me/${CONTACT.wa}`} target="_blank" rel="noopener noreferrer" aria-label="וואטסאפ">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-3.9A8 8 0 1 1 8 19z" /><path d="M9.2 8.6c.3 2.6 2.2 4.8 4.9 5.6l1.3-1.2-1.8-1-1 .8a5 5 0 0 1-2-2l.8-1-.9-1.9z" className="fill" /></svg></a></li>
          <li><a href={`tel:${CONTACT.tel}`} aria-label="טלפון">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l2.6.4 1.2 4-1.9 1.4a11 11 0 0 0 6.2 6.2l1.4-1.9 4 1.2.4 2.6c-.2 1.2-1.2 2.1-2.4 2.1A15.6 15.6 0 0 1 4.5 5.9c0-1.2.9-2.2 2.1-2.4z" /></svg></a></li>
          <li><a href={`mailto:${CONTACT.email}`} aria-label="מייל">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></svg></a></li>
        </ul>
        <span>© 2026 סטודיו אדיר אסייג</span>
        <span className="credit">עוצב על ידי <a href="https://shai-designs.app" target="_blank" rel="noopener">Shai-designs.app</a></span>
      </div>
    </footer>
  );
}
