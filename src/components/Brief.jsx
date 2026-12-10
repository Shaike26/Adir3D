import { useEffect, useRef, useState } from 'react';
import { SERVICES as S, CONTACT } from '../data.js';
const SERVICES = S.map((s) => s[0]);

/**
 * The "Send brief" form, one question at a time. It composes a WhatsApp
 * message (nothing is sent to or stored on the site), so it works on any host.
 */
const STEPS = ['מה מעניין אתכם?', 'איך קוראים לכם?', 'ספרו בכמה מילים על החלל'];

export default function Brief({ open, onClose }) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState([SERVICES[0]]);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setStep(0); setDone(false); setErr('');
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = ref.current?.querySelector('[data-first]');
    el?.focus();
  }, [step, open, done]);

  const toggle = (s) => {
    setErr('');
    setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));
  };

  const validate = () => {
    if (step === 0 && picked.length === 0) return 'בחרו לפחות תחום אחד, כדי שאדע במה מדובר';
    if (step === 1 && name.trim().length < 2) return 'הוסיפו שם, כדי שאדע למי אני עונה';
    return '';
  };

  const next = (e) => {
    e?.preventDefault();
    const v = validate();
    if (v) { setErr(v); ref.current?.querySelector('[data-first]')?.focus(); return; }
    setErr('');
    if (step < STEPS.length - 1) setStep(step + 1);
    else setDone(true);
  };

  const text = [
    `שלום אדיר, כאן ${name.trim()}.`,
    `אשמח לשמוע על: ${picked.join(', ')}.`,
    msg.trim() ? `על הפרויקט: ${msg.trim().slice(0, 600)}` : '',
  ].filter(Boolean).join('\n');
  const href = `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;

  return (
    <dialog ref={ref} className="brief" aria-labelledby="brief-q" onClose={onClose} onCancel={onClose}>
      <button className="brief__x" onClick={onClose} aria-label="סגירה">×</button>
      {!done ? (
        <form onSubmit={next} noValidate>
          <p className="brief__count">שאלה {step + 1} מתוך {STEPS.length}</p>
          <div className="brief__bar" aria-hidden="true"><i className={`s${step}`} /></div>
          <h2 id="brief-q" className="brief__q" aria-live="polite">{STEPS[step]}</h2>

          {step === 0 && (
            <fieldset className="pills">
              <legend className="sr-only">{STEPS[0]}</legend>
              {SERVICES.map((s, i) => (
                <label key={s} className={`pill${picked.includes(s) ? ' pill--on' : ''}`}>
                  <input type="checkbox" checked={picked.includes(s)} onChange={() => toggle(s)} data-first={i === 0 ? '' : undefined} />
                  {s}
                </label>
              ))}
            </fieldset>
          )}
          {step === 1 && (
            <>
              <label htmlFor="b-name" className="sr-only">{STEPS[1]}</label>
              <input id="b-name" className="field" data-first="" autoComplete="name" maxLength={80}
                value={name} onChange={(e) => { setName(e.target.value); if (e.target.value.trim().length > 1) setErr(''); }}
                onBlur={() => step === 1 && name && name.trim().length < 2 && setErr('השם נראה קצר מדי')}
                aria-invalid={!!err} aria-describedby={err ? 'b-err' : undefined} />
            </>
          )}
          {step === 2 && (
            <>
              <label htmlFor="b-msg" className="sr-only">{STEPS[2]} (לא חובה)</label>
              <textarea id="b-msg" className="field" rows={3} data-first="" maxLength={600}
                placeholder="למשל: דירת 4 חדרים בתל אביב, צריך הדמיות לשיווק" value={msg} onChange={(e) => setMsg(e.target.value)} />
              <p className="brief__hint">לא חובה. אפשר גם להמשיך בלי.</p>
            </>
          )}

          {err && <p id="b-err" className="brief__err" role="alert">{err}</p>}

          <div className="brief__nav">
            {step > 0 && <button type="button" className="btn btn--ghost gem" onClick={() => { setErr(''); setStep(step - 1); }}>חזרה</button>}
            <button type="submit" className="btn btn--gold gem gem--primary">{step < STEPS.length - 1 ? 'המשך' : 'הכנת ההודעה'}</button>
          </div>
          <p className="brief__privacy">ההודעה נפתחת בוואטסאפ שלכם ולא נשמרת באתר.</p>
        </form>
      ) : (
        <div className="brief__done">
          <h2 id="brief-q" className="brief__q">הבריף מוכן, {name.trim()}.</h2>
          <p className="brief__hint">נושא: {picked.join(', ')}. לחצו כדי לשלוח אותו לאדיר בוואטסאפ.</p>
          <a className="btn btn--gold gem gem--primary" href={href} target="_blank" rel="noopener noreferrer" data-first="">פתיחה בוואטסאפ</a>
          <button type="button" className="btn btn--ghost gem" onClick={() => { setDone(false); setStep(0); }}>עריכה</button>
        </div>
      )}
    </dialog>
  );
}
