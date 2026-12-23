# Jataka

A Vedic birth chart calculated from real planetary positions, shown on a 3D brass instrument, with every reading quoted from a named book. It is a static site: no database, no accounts, and birth details stay in the browser. They are saved there only if the visitor ticks "Remember me on this device".

```
npm run dev     # http://localhost:3340
npm test
npm run build   # static site in out/
```

## Languages

English, Hindi and Kannada. English strings are the keys of `lib/i18n/hi.json` and `kn.json`; `test/i18n.test.ts` fails if a string is missing or loses a `{gap}` or a `[…]`. The Hindi and Kannada are our own translations, including the book passages, and need review by a fluent reader.

## Offline and deploy

`npm run build` writes the static site to `out/` and lists its files in `out/sw.js`, so the installed app opens offline. Pushing to `main` deploys to https://jataka-kundli.vercel.app, and other branches get a preview.

## Conventions

Apparent geocentric positions (Astronomy Engine), Lahiri ayanamsa, mean lunar node, whole-sign houses, Vimshottari dasha with a 365.25-day year. `test/charts.json` holds reference charts generated with Swiss Ephemeris 2.10.03; planets and lagna must agree within 1.5 arcminutes. `test/panchang.json` and `test/saturn.json` do the same for the panchang and Sade Sati, and one test compares a day with the panchang drikpanchang.com publishes.

## Sources

- Birth readings: Brihat Jataka of Varahamihira, tr. N. Chidambaram Iyer, Madras, 1905 ([scan](https://archive.org/details/brihatjataka00varaiala)), out of copyright. `scripts/extract-quotes.py` builds `lib/book/moon.json` and `signs.json`, and lists every scanning correction and cut.
- Most asked questions: dates come from the transit stanzas that name the subject (`lib/questions.ts`), and marriage and children also use Brihat Jataka 23.1.
- Daily and seasonal readings: Brihat Samhita of Varahamihira, tr. N. Chidambaram Iyer, 1884 ([scan](https://archive.org/details/b29353130)), the chapter on planetary motions.
- `scripts/check-quotes.py` compares the hand-typed quotations in `lib/book/` with both scans. Run it after changing one.
- Places: GeoNames, CC BY 4.0, built by `scripts/build-places.py`. World cities over 15,000 people, and every Indian town and village it lists, with old and local-script names.
- Stars: HYG 4.1, CC BY-SA 4.0, built by `scripts/build-stars.py`.
