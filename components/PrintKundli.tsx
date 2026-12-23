import { clockTime, longDate } from "@/lib/dates";
import { lang, t } from "@/lib/i18n";
import { GRAHAS, NAKSHATRAS, RASHIS, antardashas, type Chart, type Graha } from "@/lib/jyotish";
import type { Area } from "@/lib/life";
import { YOGAS, karanaName, limbAt, paksha, tithiName } from "@/lib/panchang";
import { deg } from "@/lib/readings";
import type { SadeSati } from "@/lib/transits";
import type { Birth } from "./BirthForm";
import { Citation } from "./panels/Citation";

/** Column and row of each sign, Mesha first, in the fixed South Indian square. */
const CELL = [
  [1, 0],
  [2, 0],
  [3, 0],
  [3, 1],
  [3, 2],
  [3, 3],
  [2, 3],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
  [0, 0],
];

function Square({ title, seats, lagna }: { title: string; seats: Record<Graha, number>; lagna: number | null }) {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={title}>
      {CELL.map(([c, r], sign) => (
        <g key={sign} transform={`translate(${c * 100} ${r * 100})`}>
          <rect width="100" height="100" fill="none" stroke="#2a1c0c" strokeWidth="1.5" />
          {lagna === sign && <path d="M0 24 24 0" stroke="#98181d" strokeWidth="3" />}
          <text x="94" y="15" textAnchor="end" fontSize="11" fill="#5e4524">
            {t(RASHIS[sign])}
          </text>
          {GRAHAS.filter((g) => seats[g] === sign).map((g, i) => (
            <text key={g} x={i < 5 ? 8 : 54} y={34 + (i % 5) * 15} fontSize="13" fill="#2a1c0c">
              {t(g)}
            </text>
          ))}
        </g>
      ))}
      <text x="200" y="205" textAnchor="middle" fontSize="20" fill="#98181d">
        {title}
      </text>
    </svg>
  );
}

export function PrintKundli({
  chart,
  birth,
  areas,
  sadeSati,
  now,
}: {
  chart: Chart;
  birth: Birth;
  areas: Area[];
  sadeSati: SadeSati[];
  now: Date;
}) {
  const seat = (key: "sign" | "navamsa") =>
    Object.fromEntries(GRAHAS.map((g) => [g, chart.positions[g][key]])) as Record<Graha, number>;
  const maha = chart.dashas.find((d) => now >= d.start && now < d.end);
  const span = (from: Date, to: Date) => t("{from} to {to}", { from: longDate(from), to: longDate(to) });
  const tithi = limbAt("tithi", chart.birth);
  const born = [
    new Date(+birth.utc + birth.offsetMinutes * 60_000).toISOString().slice(0, 10).split("-").reverse().join("/"),
    birth.timeKnown ? clockTime(birth.utc, birth.zone) : t("time not known"),
    birth.place,
  ].join(", ");
  return (
    <article className="sheet">
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
        <img src="/icons/logo.svg" alt="" width={48} height={48} />
        <h1>{t("Kundli")}</h1>
      </header>
      <p>{born}</p>
      <div className="squares">
        <Square title={t("Rashi")} seats={seat("sign")} lagna={chart.lagna?.sign ?? null} />
        <Square
          title={t("Navamsa")}
          seats={seat("navamsa")}
          lagna={chart.lagna ? Math.floor(chart.lagna.lon / (30 / 9)) % 12 : null}
        />
      </div>
      {!birth.timeKnown && (
        <p>
          {t(
            "Lagna and dashas are not shown, because they need a birth time. Without one, dasha dates could be wrong by years. Planets are placed for noon.",
          )}
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th scope="col">{t("Graha")}</th>
            <th scope="col">{t("Rashi")}</th>
            <th scope="col">{t("Nakshatra")}</th>
            <th scope="col">{t("Navamsa")}</th>
          </tr>
        </thead>
        <tbody>
          {chart.lagna && (
            <tr>
              <th scope="row">{t("Lagna")}</th>
              <td>
                {t(RASHIS[chart.lagna.sign])} {deg(chart.lagna.lon)}
              </td>
              <td>{t(NAKSHATRAS[Math.floor(chart.lagna.lon / (360 / 27))])}</td>
              <td>{t(RASHIS[Math.floor(chart.lagna.lon / (30 / 9)) % 12])}</td>
            </tr>
          )}
          {GRAHAS.map((g) => chart.positions[g]).map((p) => (
            <tr key={p.graha}>
              <th scope="row">{t(p.graha)}</th>
              <td>
                {t(RASHIS[p.sign])} {deg(p.lon)}
              </td>
              <td>
                {t(NAKSHATRAS[p.nakshatra])} {p.pada}
              </td>
              <td>{t(RASHIS[p.navamsa])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {birth.timeKnown && (
        <>
          <h2>{t("Panchang at birth")}</h2>
          <p>
            {t("Tithi")}: {t(paksha(tithi))} {t(tithiName(tithi))}. {t("Yoga")}: {t(YOGAS[limbAt("yoga", chart.birth)])}.{" "}
            {t("Karana")}: {t(karanaName(limbAt("karana", chart.birth)))}.
          </p>
          <h2>{t("Vimshottari mahadashas")}</h2>
          <table>
            <tbody>
              {chart.dashas.map((d) => (
                <tr key={d.lord}>
                  <th scope="row">{t(d.lord)}</th>
                  <td>{span(d.start, d.end)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {maha && (
            <>
              <h2>{t("All antardashas in {maha}", { maha: t(maha.lord) })}</h2>
              <table>
                <tbody>
                  {antardashas(maha).map((d) => (
                    <tr key={d.lord}>
                      <th scope="row">{t(d.lord)}</th>
                      <td>{span(d.start, d.end)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
      <h2>{t("All Sade Sati periods in 100 years")}</h2>
      <ul>
        {sadeSati.map((c) => (
          <li key={+c.from}>{span(c.from, c.until)}</li>
        ))}
      </ul>
      <h2 className="readings">{t("What the book says")}</h2>
      {lang() !== "en" && (
        <p>{t("These passages were translated for this site. The English they were made from is printed under each one.")}</p>
      )}
      {areas
        .filter((a) => a.readings.length)
        .map((a) => (
          <section key={a.id}>
            <h3>{a.title}</h3>
            {a.readings.map((r) => (
              <div className="entry" key={r.id}>
                <h4>{r.title}</h4>
                <p>{r.because}</p>
                <blockquote>{t(r.quote)}</blockquote>
                {lang() !== "en" && (
                  <p lang="en" className="original">
                    {r.quote}
                  </p>
                )}
                <Citation chapter={r.chapter} stanza={r.stanza} />
              </div>
            ))}
          </section>
        ))}
      <p>
        {t(
          "These are the words of an ancient text in an old translation. It is tradition, not a proven prediction, and one passage often contradicts another.",
        )}{" "}
        {t("[…] marks words left out here; the scan has them in full.")}
      </p>
    </article>
  );
}
