<div align="center">

<img src="public/icons/logo.svg" width="88" alt="Jataka logo" />

# Jataka

**A free Vedic birth chart on a 3D brass instrument, with every reading quoted from a named book.**

Kundli, daily panchang, and good and bad times, calculated from real planetary positions. In English, Hindi and Kannada.

[Live site](https://jataka-kundli.vercel.app) · [Walkthrough video](docs/walkthrough.mp4)

<img src="docs/walkthrough.gif" alt="Jataka walkthrough: casting a chart, stars folding into the kundli, and a palm leaf turning over" width="760" />

</div>

## Why Jataka

Most horoscope sites never say where a prediction comes from. Jataka shows its working.

- **Real positions.** Planets, lagna, sign changes and panchang are tested against Swiss Ephemeris.
- **Real books.** Every reading names its chapter and stanza in the Brihat Jataka or Brihat Samhita, and links to the scan.
- **Honest about limits.** Without a birth time it leaves out what it can't know. It makes no death predictions.
- **Private.** There is no account and no database. Birth details never leave the browser, and are saved there only if you ask.

## Screenshots

|                                                                                       |                                                                                           |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![Today](docs/screenshots/today.jpg)                                                  | ![Life](docs/screenshots/life.jpg)                                                        |
| **Today.** The day's reading and panchang. Pillars rise with your score in each sign. | **Life.** Marriage, job, money and more on palm leaves. Tap the open one to turn it over. |
| ![Timing](docs/screenshots/timing.jpg)                                                | ![Kundli](docs/screenshots/fold.jpg)                                                      |
| **Timing.** Long good and hard periods, dashas, and every Sade Sati in 100 years.     | **Kundli.** The stars you were born under fly into their signs.                           |

<p align="center">
  <img src="docs/screenshots/mobile-english.jpg" width="200" alt="Kundli on a phone, in English" />
  <img src="docs/screenshots/mobile-hindi.jpg" width="200" alt="Most asked questions on a phone, in Hindi" />
  <img src="docs/screenshots/mobile-kannada.jpg" width="200" alt="Kundli on a phone, in Kannada" />
  <img src="docs/screenshots/pdf.jpg" width="306" alt="The kundli as a PDF" />
</p>

## Features

| View          | What it shows                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------- |
| **Today**     | Daily reading, four weeks ahead, tithi, nakshatra, yoga, karana, sunrise and Rahu Kalam by city |
| **Life**      | The most asked questions, plus readings on career, money, love, home, mind and fortune          |
| **Timing**    | Jupiter and Saturn periods, mahadasha and antardasha, Sade Sati dates                           |
| **Kundli**    | Lagna, Chandra and Navamsa charts, and a printable PDF                                          |
| **Birth sky** | The planets at your birth. Turn the toothed wheel to move through the years                     |

- Search covers Indian cities, towns and villages, by old and new names, and larger cities worldwide.
- Installs as an app and opens offline after the first visit.
- Works with a keyboard and respects reduced motion.

## Tech

- [Next.js 16](https://nextjs.org) static export, React 19 and TypeScript
- [three.js](https://threejs.org) with React Three Fiber. Every object is modelled in code.
- [Astronomy Engine](https://github.com/cosinekitty/astronomy) for planetary positions
- [Vitest](https://vitest.dev) for tests

```
app/            page, metadata, icons, manifest
components/     3D scene, form, printable kundli
  panels/       Today, Life, Timing, Kundli, Birth sky
lib/            astronomy, panchang, dashas, transits, readings
  book/         quoted passages
  i18n/         Hindi and Kannada
public/data/    places and stars
scripts/        build the data and check quotes against the scans
test/           tests and Swiss Ephemeris reference data
```

## Run locally

```bash
npm install
npm run dev     # http://localhost:3340
```

## Check

```bash
npm test
npm run lint
npm run build   # static site in out/, with the offline file list in out/sw.js
```

Pushing to `main` deploys the [live site](https://jataka-kundli.vercel.app). Other branches get a preview.

## Languages

English strings are the keys of `lib/i18n/hi.json` and `kn.json`. `test/i18n.test.ts` fails if a string is missing or loses a `{gap}` or a `[…]`. The Hindi and Kannada, including the book passages, are our own translations and still need review by a fluent reader. Corrections are welcome.

## How it is calculated

Apparent geocentric positions (Astronomy Engine), Lahiri ayanamsa, mean lunar node, whole-sign houses, Vimshottari dasha with a 365.25-day year. `test/charts.json` holds reference charts generated with Swiss Ephemeris 2.10.03; planets and lagna must agree within 1.5 arcminutes. `test/panchang.json` and `test/saturn.json` do the same for the panchang and Sade Sati, and one test compares a day with the panchang drikpanchang.com publishes.

## Sources

- Birth readings: Brihat Jataka of Varahamihira, tr. N. Chidambaram Iyer, Madras, 1905 ([scan](https://archive.org/details/brihatjataka00varaiala)), out of copyright. `scripts/extract-quotes.py` builds `lib/book/moon.json` and `signs.json`, and lists every scanning correction and cut.
- Most asked questions: dates come from the transit stanzas that name the subject (`lib/questions.ts`), and marriage and children also use Brihat Jataka 23.1.
- Daily and seasonal readings: Brihat Samhita of Varahamihira, tr. N. Chidambaram Iyer, 1884 ([scan](https://archive.org/details/b29353130)), the chapter on planetary motions.
- `scripts/check-quotes.py` compares the hand-typed quotations in `lib/book/` with both scans. Run it after changing one.
- Places: GeoNames, CC BY 4.0, built by `scripts/build-places.py`. World cities over 15,000 people, and every Indian town and village it lists, with old and local-script names.
- Stars: HYG 4.1, CC BY-SA 4.0, built by `scripts/build-stars.py`.
