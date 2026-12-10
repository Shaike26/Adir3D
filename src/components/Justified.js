import { useEffect, useState } from 'react';

/* Justified rows: every row spans the full width and all photographs in a row
   share one height, so the gallery ends flush instead of in ragged columns.
   Portrait shots are spread between landscapes (or paired on phones), then the
   rows are cut by a small dynamic programme that keeps each row's combined
   aspect ratio close to the target for the screen width. */

const ORDERS = {
  // spread portraits evenly through the landscapes
  spread(items) {
    const P = items.filter((i) => i.ar < 1), L = items.filter((i) => i.ar >= 1);
    if (!P.length || !L.length) return items;
    const out = [...L];
    P.forEach((p, k) => out.splice(Math.min(out.length, Math.round(((k + 0.5) * out.length) / P.length) + k), 0, p));
    return out;
  },
  // keep portraits together so they can share a row
  paired(items) {
    const P = items.filter((i) => i.ar < 1), L = items.filter((i) => i.ar >= 1);
    const out = [...L];
    const at = Math.max(1, Math.round(out.length / 2));
    out.splice(at, 0, ...P);
    return out;
  },
};

function cut(items, target) {
  const n = items.length;
  const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(0);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    let sum = 0;
    for (let i = j - 1; i >= 0 && j - i <= 4; i--) {
      sum += items[i].ar;
      const c = best[i] + ((sum - target) / target) ** 2;
      if (c < best[j]) { best[j] = c; from[j] = i; }
    }
  }
  const rows = [];
  for (let j = n; j > 0; j = from[j]) rows.unshift(items.slice(from[j], j));
  return { rows, cost: best[n] };
}

export function justify(items, target) {
  const tries = Object.values(ORDERS).map((o) => cut(o(items), target));
  return tries.sort((a, b) => a.cost - b.cost)[0].rows;
}

const TARGETS = [['(min-width: 1000px)', 3.4], ['(min-width: 640px)', 2.4]];
const pick = () => (typeof window === 'undefined' ? 3.4 : (TARGETS.find(([q]) => window.matchMedia(q).matches)?.[1] ?? 1.5));

/** The row target for the current screen width, updated on resize. */
export function useRowTarget() {
  const [t, setT] = useState(pick);
  useEffect(() => {
    const on = () => setT(pick());
    const mqs = TARGETS.map(([q]) => window.matchMedia(q));
    mqs.forEach((m) => m.addEventListener('change', on));
    return () => mqs.forEach((m) => m.removeEventListener('change', on));
  }, []);
  return t;
}
