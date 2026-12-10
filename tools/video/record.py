"""Frame-by-frame walkthrough of the Scroll Film Version on a fake clock.
Every CSS animation/transition is paused and stepped to the same virtual time,
so the capture is smooth whatever the real screenshot speed.
Route: film -> gallery -> "חללים עם משמעות" -> click "לפרויקט המלא" on the
children's club -> project page (hero, text, gallery, next project, footer).
Usage: python3 record.py desktop|mobile OUTDIR"""
import asyncio, sys, os, math
from playwright.async_api import async_playwright

MODE, OUT = sys.argv[1], sys.argv[2]
FPS, DUR = 24, 44.0
TICK = 48  # virtual ms per video frame: exactly three 16 ms animation frames, so motion advances evenly
DESK = MODE == 'desktop'
W, H, DSF = (1440, 900, 1) if DESK else (430, 930, 2)
URL = os.environ.get('SITE_URL', 'http://127.0.0.1:8774/index.html')
PROJECT = 'club'  # the project opened from the showcase (second in the list)
os.makedirs(OUT, exist_ok=True)

def sm(u):
    u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)

# The film plays at exactly one film frame per video frame (240 frames over 239/24 s, linear).
FILM_T0 = 0.8
FILM_T1 = FILM_T0 + 239 / FPS
CLICK_T = 26.4  # press "לפרויקט המלא"
# (time s, target[, 'lin']); targets before CLICK_T are home-page positions, after it project-page ones
KEYS = [(0, 'film:0'), (FILM_T0, 'film:0'), (FILM_T1, 'film:1', 'lin'),
        (12.6, 'viz'), (13.4, 'viz'),
        (20.6, 'vizEnd'), (21.6, 'show'), (22.2, 'show'),
        (24.2, 'showClub'), (CLICK_T, 'showClub'),
        (CLICK_T + 0.05, 'pp:top'), (29.0, 'pp:top'),
        (30.6, 'pp:body'), (32.2, 'pp:body'),
        (33.8, 'pp:gal'), (37.6, 'pp:galEnd'),
        (39.4, 'pp:next'), (40.4, 'pp:next'),
        (42.0, 'pp:end'), (44.0, 'pp:end')]

CURSOR = """(() => {
  const d = document.createElement('div'); d.id = '__cur';
  d.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform';
  d.innerHTML = %s;
  document.documentElement.appendChild(d);
})()""" % (
    "'<svg width=\"26\" height=\"26\" viewBox=\"0 0 26 26\"><path d=\"M3 2 L3 21 L8.5 16 L12 24 L15.5 22.5 L12 14.8 L19.5 14.8 Z\" fill=\"#fff\" stroke=\"#111\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/></svg>'"
    if DESK else
    "'<div style=\"width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.85);box-shadow:0 0 0 6px rgba(255,255,255,.12)\"></div>'")

STEP = """(vt) => {
  for (const a of document.getAnimations()) {
    if (a.__t0 === undefined) { a.__t0 = vt; try { a.pause(); } catch (e) {} }
    try { a.currentTime = vt - a.__t0; } catch (e) {}
  }
}"""

HOME_T = """() => {
  const top = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
  const rn = document.querySelector('.rn'); const vh = innerHeight;
  const show = document.getElementById('projects'); const span = show.offsetHeight - vh;
  return { film: rn.offsetHeight - vh, viz: top('#viz') - 70, vizEnd: top('#projects') - vh,
           show: top('#projects'), showClub: top('#projects') + span / 3 + 2 };
}"""
PP_T = """() => {
  const top = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY;
  const vh = innerHeight; const g = document.querySelector('.pp-gallery-band');
  return { 'pp:top': 0, 'pp:body': top('.pp-body') - 110, 'pp:gal': top('.pp-gallery-band') - 70,
           'pp:galEnd': Math.max(top('.pp-gallery-band'), top('.pp-gallery-band') + g.offsetHeight - vh),
           'pp:next': top('.pp-next') - vh * 0.25, 'pp:end': document.documentElement.scrollHeight - vh };
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=DSF,
                                  is_mobile=not DESK, has_touch=not DESK, bypass_csp=True)  # recording only: lets the injected cursor carry inline styles
        pg = await ctx.new_page()
        await pg.clock.install()
        await pg.goto(URL)
        for _ in range(400):
            await pg.clock.run_for(100); await asyncio.sleep(0.1)
            if await pg.evaluate("!!document.querySelector('.rn-pre--done')"): break
        # every film frame, every photo on the page, and the project page's photos
        # (warmed into the cache) are loaded and decoded before the first frame
        await pg.evaluate("""() => {
          document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
          window.__warm = [];
          for (const n of ['club01','club02','club03','club04','club05','club06','club07','club08','club09','club10','law01']) {
            const im = new Image(); im.src = 'media/proj/' + n + '.webp'; window.__warm.push(im);
          }
        }""")
        for k in range(300):
            await pg.clock.run_for(100); await asyncio.sleep(0.1)
            pend = await pg.evaluate("[...document.images, ...window.__warm].filter(i => !(i.complete && i.naturalWidth)).length")
            if k >= 200 and pend == 0: break
        print(MODE, 'loaded; pending', pend, 'after', k / 10, 's', flush=True)
        await pg.evaluate("Promise.all([...document.images, ...window.__warm].map(i => i.decode().catch(() => {})))")
        for _ in range(20):
            await pg.clock.run_for(100); await asyncio.sleep(0.1)

        T = await pg.evaluate(HOME_T)
        def target(k):
            if k.startswith('film:'): return float(k[5:]) * T['film']
            return T[k]
        def scroll_at(t):
            for a, b in zip(KEYS, KEYS[1:]):
                t0, k0, t1, k1 = a[0], a[1], b[0], b[1]
                if t0 <= t <= t1:
                    if k0.startswith('pp:') != k1.startswith('pp:'): return target(k1)  # the jump at the click
                    u = (t - t0) / (t1 - t0)
                    return target(k0) + (target(k1) - target(k0)) * (u if len(b) > 2 else sm(u))
            return target(KEYS[-1][1])

        await pg.evaluate(CURSOR)
        n = int(DUR * FPS); vt = 0.0; prev = scroll_at(0)
        btn = None; clicked = False; cx, cy = (1180, 640) if DESK else (W * 0.62, H * 0.6)
        for i in range(n):
            t = i / FPS
            if t >= CLICK_T and not clicked:
                # press "לפרויקט המלא" for real: the hash route opens the project page
                r = await pg.evaluate("(() => { const b = document.querySelector('.show__item--in .btn'); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
                bx, by = r
                if DESK: await pg.mouse.click(bx, by)
                else: await pg.touchscreen.tap(bx, by)
                clicked = True
                for _ in range(3):
                    await pg.clock.run_for(16)
                if not await pg.evaluate("!!document.querySelector('.pp-body')"):
                    await pg.evaluate("location.hash = 'p-" + PROJECT + "'")  # fallback if the tap missed
                    for _ in range(3):
                        await pg.clock.run_for(16)
                await pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')")
                await pg.evaluate("document.getElementById('__cur') || (" + CURSOR + ")")
                T.update(await pg.evaluate(PP_T))
            y = scroll_at(t)
            await pg.evaluate(f"window.scrollTo(0,{y:.1f})")
            if t >= 25.0 and not clicked and btn is None:
                for _ in range(2):
                    await pg.clock.run_for(16)
                r = await pg.evaluate("(() => { const b = document.querySelector('.show__item--in .btn'); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
                btn = (r[0], r[1])
            # pointer: desktop cursor drifts, hovers gallery tiles, travels to the button and clicks;
            # phone finger shows while it swipes and taps the button
            if DESK:
                if 13.4 <= t <= 20.6:
                    u = (t - 13.4) / 7.2
                    cx, cy = 1040 + 220 * math.sin(u * 4.4), 430 + 150 * math.sin(u * 2.7 + 1)
                elif 21.6 <= t < 25.0 or (t >= 25.0 and not btn):
                    cx, cy = 980 + 30 * math.sin(t), 520 + 20 * math.cos(t)
                elif btn and t < CLICK_T + 0.6:
                    u = sm((t - 25.0) / (CLICK_T - 0.2 - 25.0))
                    cx, cy = 980 + (btn[0] - 980) * u, 520 + (btn[1] - 520) * u
                elif 33.8 <= t <= 37.6:
                    u = (t - 33.8) / 3.8
                    cx, cy = 720 + 360 * math.sin(u * 3.2), 470 + 140 * math.sin(u * 2.1 + .6)
                elif t >= CLICK_T:
                    cx, cy = 1100 + 50 * math.sin(t * 0.5), 620 + 40 * math.cos(t * 0.4)
                else:
                    cx, cy = 1180 + 60 * math.sin(t * 0.5), 640 + 40 * math.cos(t * 0.4)
                await pg.mouse.move(cx, cy)
                await pg.evaluate(f"document.getElementById('__cur').style.transform='translate({cx:.1f}px,{cy:.1f}px)'")
            else:
                moving = abs(y - prev) > 1.5
                tapping = btn is not None and CLICK_T - 0.9 <= t <= CLICK_T + 0.25
                if tapping:
                    cx, cy, vis = btn[0], btn[1], 1
                else:
                    phase = (t * 1.1) % 1
                    cy = H * (0.72 - 0.34 * phase); cx = W * 0.62; vis = 1 if moving else 0
                await pg.evaluate(f"(()=>{{const c=document.getElementById('__cur');c.style.transform='translate({cx:.1f}px,{cy:.1f}px)';c.style.opacity='{vis}';c.style.transition='opacity .2s'}})()")
            prev = y
            await pg.clock.run_for(TICK); vt += TICK
            await pg.evaluate(f"({STEP})({vt})")
            await pg.screenshot(path=f'{OUT}/f{i + 1:04d}.jpg', type='jpeg', quality=88)
        await b.close()
        print(MODE, 'frames', n, flush=True)

asyncio.run(main())
