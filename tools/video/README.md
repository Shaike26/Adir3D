# Client video: desktop + mobile side by side

Makes the 44-second "Adir Assayag - desktop and mobile.mp4" for the client page.

1. Build and serve the site: `npm run build && npx serve -l 8774 dist` (from the repo root).
2. Record both views frame by frame (Playwright, fake clock, so playback is smooth):
   `python3 tools/video/record.py desktop rec/d` and `python3 tools/video/record.py mobile rec/m`.
   Set `SITE_URL` to record another address.
3. Compose them onto the backdrop: `tools/video/compose.sh rec/d rec/m "Adir Assayag - desktop and mobile.mp4"`.

`bg.html` is the source of `bg.png` (headline, browser window, phone frame); `dmask.png`, `pmask.png` round the screen corners and `notch.png` is the phone notch.
Needs Python 3 with Playwright (Chromium) and ffmpeg.
