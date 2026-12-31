# NauticaHarvin.com

The revamp of the portfolio. Plain HTML, CSS and ES modules: no build step, nothing to install.

## Run it

ES modules don't load from `file://`, so serve the folder:

```bash
python3 serve.py   # a local server that never serves stale CSS/JS
# then open http://localhost:8000/
```

The site itself lives in `public/`; file paths below are relative to that folder (except `tools/`). It is hosted on Cloudflare (settings in `wrangler.jsonc`) at https://nauticaharvin.com.

## How the page flows

1. **Opener**: Codrops' Atmospheric Depth Gallery. Scrolling (wheel, swipe or arrow keys) flies through 8 photos, one of each kind (city, church, headshots, events, portraits, street, travel, people), and the background takes its colours from each photo. The page itself doesn't scroll while it plays.
2. **Header**: pushing on past the last photo (or "Skip intro") wipes the gallery up. The header comes in, set like brandonyasin.com's: your name, a signature that draws itself, the nav, Chicago time, and the time dial. The site's colours follow the time in Chicago (paper white by day, golden yellow at dawn and dusk, warm black at night); dragging the dial round time-travels through the day, and "Time travel ×" comes back to now. "Replay intro" is under the nav. Your song (`audio/site.mp3`) fades in as the signature draws, and "Sound on / off" under the nav turns it off (remembered on that browser). Browsers only allow sound after a click, tap or key press, so if someone scrolled through the opener, it starts on their first click instead.
3. **Collections** (the Work section): when it scrolls into view the page holds still, a small frame flip-books through photos, then grows into the first card and opens into a row of collection cards, 4 across on a laptop (the same categories as the opener). The row is endless: scroll, drag, the arrow buttons or the arrow keys move it, and each card keeps cycling its photos. Clicking a card opens it the way brandonyasin.com opens a case: the labels drop away, the other cards shrink and fade, the card's photo flies to the right half of the screen and the collection's name rises in big at the bottom left; below come the blurb and every photo, numbered. "Back" or Esc flies the photo back into its card. Clicking a single photo there opens it with Codrops' Repeating Image Transition: copies of the photo step across the screen and it lands full height in a panel, with its collection, number and caption beside it. Esc or Close goes back one level at a time.
4. **About** (set like brandonyasin.com/about): a big statement, your portrait and 3 paragraphs, what you do, then three values with photos.
5. **Contact**.

## Things you'll want to change

| What | Where |
| --- | --- |
| The opener's photos, their order, colours, words and SHOT lines | `js/gallery-data.js` (one entry per photo; add or remove entries to change the count) |
| How hard you push past the last photo to reach the intro | `endPush` in `js/gallery/Scroll.js` |
| Spacing between photos, parallax, the "breath" | the settings at the top of `js/gallery/Gallery.js` |
| Scroll speed and smoothing | the settings at the top of `js/gallery/Scroll.js` |
| Collections: names, order, blurbs, photos | `js/collections-data.js` (one entry per collection; add a "birds" one when you have the shots) |
| Flip-book speed and length, row smoothing, how often cards change photo | the settings at the top of `js/collections.js` |
| How a single photo opens (number of copies, speed, wipe direction, tilt, arc) | `config` at the top of `js/photo-open.js` |
| Cards across the row (4 / 2.3 / 1.4) | `--cards` on `.reel__track` in `css/site.css` |
| Colours, type, spacing | `css/site.css` (`:root` at the top) |
| Colours for each hour of the day (night, dawn/dusk yellow, day) | `KEYS` at the top of `js/daylight.js` |
| The song | save it as `audio/site.mp3`; volume and fade times are at the top of `js/sound.js` |
| Your portrait | save it as `img/me.webp` (a placeholder frame shows until then) |
| The signature | the `<path>`s in the header's `<svg>` in `index.html` (trace your own signature to replace them) |
| About text, what you do, the three values | the `.about` section in `index.html` |

## Adding photos

Export from Lightroom as JPEG (long edge ~1600px), or as WebP, into `img/`. Then add an entry in `js/gallery-data.js` (opener) and/or to a collection in `js/collections-data.js`. Give every photo real `alt` text.

## Files

```
index.html            the page
css/site.css          all styles
css/gallery.css       the opener's overlay (labels, progress bar, skip)
js/main.js            start-up: the opener, the hand-off to the site, Lenis smooth scroll
js/collections.js     the Collections flip-book intro, endless row and full-screen collection view
js/collections-data.js  the collections and their photos
js/photo-open.js      opening one photo (Codrops Repeating Image Transition, flat version)
js/gallery-data.js    the opener's photos and colours
js/gallery/           the opener (Codrops Atmospheric Depth Gallery by Houmahani Kane)
                      Changed from the original: plain ES modules instead of Vite, no debug panel or FPS
                      meter, the end-of-gallery push (Scroll.js), arrow keys, Engine.stop(), the frame text
                      colour from each photo's background (index.js), the SHOT row (Label.js)
vendor/three/         three.js 0.183 (the "three" import is mapped to it in index.html)
vendor/               GSAP and Lenis
img/                  your photos (WebP)
```

## Credits

The opener is adapted from Codrops' [Atmospheric Depth Gallery](https://github.com/houmahani/codrops-depth-gallery)
by Houmahani Kane, and opening a single photo from Codrops' [Repeating Image Transition](https://github.com/codrops/RepeatingImageTransition),
both MIT licensed. Their licenses are in the `LICENSE-codrops-*.txt` files; keep them with the code.
The Collections intro is my own code, inspired by the opening of brandonyasin.com.

## Winter 75 Hard journal (journal/)

The page is `journal/index.html` (open http://localhost:8000/journal/ while serve.py runs). It is linked as "Journal" in the main nav.
Everything it shows comes from `js/journal-data.js`: the challenge start date (2027-01-01), the six daily rules, week titles and the day entries.

Adding a day (about two minutes):

1. Make the clip: `tools/web-clip.sh ~/Downloads/IMG_1234.MOV 1` (day number; optional start/end times to trim, e.g. `... 1 00:00:03 00:00:18`).
   It writes `journal/media/day-01.mp4` (720x1280, a few MB) and `day-01.jpg`. Needs ffmpeg (`brew install ffmpeg`).
2. In `js/journal-data.js`, copy the example block at the bottom of `entries` and fill it in: day, date, title, note, which rules you did (`done`), video/poster paths, TikTok link.
3. Refresh. The day count, streak and the 75 squares update on their own. Chicago's low/high for each day is filled in from Open-Meteo unless you give a `temp`.
