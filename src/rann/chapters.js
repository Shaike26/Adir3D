/**
 * Five chapters, one per 48 frames (2.00 s) of Rann Mahal's 240-frame film:
 * the palace at dusk, the gate, the water court, the colonnade, the terrace.
 * `side` alternates so the copy always sits opposite the focal point of the
 * shot, keeping the architecture unobstructed. Hebrew letters stand in for the
 * roman numerals; the copy speaks for Adir's studio.
 */
export const CHAPTERS = [
  {
    n: 'א׳',
    side: 'right',
    eyebrow: 'סטודיו אדיר אסייג · הדמיות אדריכליות',
    title: ['רואים את המקום', 'לפני שהוא נבנה.'],
    body: 'הדמיות פוטוריאליסטיות של פנים וחוץ, וידאו וסיורים ב־360°.',
    scroll: 'גללו כדי להיכנס',
  },
  {
    n: 'ב׳',
    side: 'left',
    eyebrow: 'פרק ב׳ · הכניסה',
    title: ['כל פרט', 'במקומו.'],
    body: 'פתחים, חומרים ואור כפי שייראו במציאות, כדי להחליט לפני שבונים.',
  },
  {
    n: 'ג׳',
    side: 'right',
    eyebrow: 'פרק ג׳ · החצר',
    title: ['חלל שנבנה', 'לשעות הערב.'],
    body: 'תאורה, מים והשתקפויות מוצגים בדיוק כפי שירגישו.',
  },
  {
    n: 'ד׳',
    side: 'left',
    eyebrow: 'פרק ד׳ · הפנים',
    title: ['אור, חומר,', 'ונוף אחד.'],
    body: 'חללים עם ריהוט, חומרים ואור אמיתיים, מהזווית שבה באמת יחיו בהם.',
  },
  {
    n: 'ה׳',
    side: 'footer',
    eyebrow: 'פרק ה׳ · המרפסת',
    title: ['ומכאן,', 'לעבודות.'],
  },
];

export const NAV_SHORT = ['הסטודיו', 'הכניסה', 'החצר', 'הפנים', 'המרפסת'];

export const FOOTER = {
  note: 'הדמיות, פרויקטים ותכנון פנים מהשנים האחרונות, ממש כאן למטה.',
  work: [
    ['#viz', 'כל ההדמיות'],
    ['#projects', 'פרויקטים נבחרים'],
    ['#about', 'אודות הסטודיו'],
  ],
};
