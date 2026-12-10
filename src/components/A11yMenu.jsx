import { useEffect, useRef, useState } from 'react';

/** Self-built accessibility menu (תפריט נגישות). Each option toggles a class
 *  on <html>; choices persist in localStorage when it is available. */
const OPTS = [
  ['a11y-text', 'הגדלת טקסט'],
  ['a11y-contrast', 'ניגודיות גבוהה'],
  ['a11y-links', 'הדגשת קישורים'],
  ['a11y-font', 'גופן קריא'],
  ['a11y-focus', 'הדגשת מיקוד'],
  ['a11y-still', 'עצירת אנימציות'],
];
const KEY = 'adir-a11y';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ } };

export default function A11yMenu() {
  const [on, setOn] = useState(read);
  const [open, setOpen] = useState(false);
  const dlg = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    OPTS.forEach(([c]) => root.classList.toggle(c, on.includes(c)));
    save(on);
  }, [on]);

  useEffect(() => {
    const d = dlg.current;
    if (open && d && !d.open) d.showModal();
    if (!open && d?.open) d.close();
  }, [open]);

  useEffect(() => {
    const k = (e) => { if (e.altKey && (e.key === 'a' || e.key === 'A' || e.code === 'KeyA')) { e.preventDefault(); setOpen(true); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const flip = (c) => setOn((v) => (v.includes(c) ? v.filter((x) => x !== c) : [...v, c]));

  return (
    <>
      <button className="a11y-btn" aria-label="תפריט נגישות" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2" /><path d="M4 8.5 12 10l8-1.5M12 10v5m0 0-3.5 6M12 15l3.5 6" /></svg>
      </button>
      <dialog ref={dlg} className="a11y" aria-labelledby="a11y-h" onClose={() => setOpen(false)}>
        <h2 id="a11y-h">תפריט נגישות</h2>
        <div className="a11y__grid">
          {OPTS.map(([c, label]) => (
            <button key={c} aria-pressed={on.includes(c)} onClick={() => flip(c)}>{label}</button>
          ))}
        </div>
        <div className="a11y__row">
          <button onClick={() => setOn([])}>איפוס הגדרות</button>
          <button onClick={() => setOpen(false)}>סגירה</button>
        </div>
        <p className="a11y__note">קיצור מקלדת: Alt+A. הצהרת הנגישות תתווסף באתר החי.</p>
      </dialog>
    </>
  );
}
