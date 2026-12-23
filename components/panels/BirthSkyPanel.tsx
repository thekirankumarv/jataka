import type { Birth } from "@/components/BirthForm";
import { DAY, YEAR_DAYS, longDate } from "@/lib/dates";
import { locale, t } from "@/lib/i18n";
import { GRAHAS, NAKSHATRAS, RASHIS, antardashas, position, type Chart } from "@/lib/jyotish";
import { deg } from "@/lib/readings";

export const LIFE_DAYS = 120 * YEAR_DAYS;

export function BirthSkyPanel({
  chart,
  birth,
  date,
  days,
  setDays,
  now,
}: {
  chart: Chart;
  birth: Birth;
  date: Date;
  days: number;
  setDays: (d: number) => void;
  now: Date;
}) {
  const maha = chart.dashas.find((d) => date >= d.start && date < d.end);
  const antar = maha && antardashas(maha).find((d) => date >= d.start && date < d.end);
  const today = (+now - +birth.utc) / DAY;
  const years = Math.floor(days / YEAR_DAYS);
  return (
    <>
      <h2>
        {days < 0.5
          ? birth.timeKnown
            ? t("The moment you were born")
            : t("Noon on the day you were born")
          : t("{date}, age {years}", { date: longDate(date), years })}
      </h2>
      {birth.timeKnown && maha && antar && (
        <p>
          {t("{maha} mahadasha until {mahaEnd}, {antar} antardasha until {antarEnd}", {
            maha: t(maha.lord),
            mahaEnd: longDate(maha.end),
            antar: t(antar.lord),
            antarEnd: longDate(antar.end),
          })}
        </p>
      )}
      <input
        type="range"
        aria-label={t("Move through your life")}
        aria-valuetext={t("{date}, age {years}", { date: longDate(date), years })}
        min={0}
        max={LIFE_DAYS}
        step={1}
        value={days}
        onChange={(e) => setDays(Number(e.target.value))}
      />
      {birth.timeKnown && (
        <div className="life" aria-hidden>
          {chart.dashas.map((d) => {
            const from = Math.max(0, (+d.start - +birth.utc) / DAY),
              to = Math.min(LIFE_DAYS, (+d.end - +birth.utc) / DAY);
            return (
              to > from && (
                <span key={d.lord} className={d === maha ? "now" : ""} style={{ flexGrow: to - from }}>
                  {[...new Intl.Segmenter(locale()).segment(t(d.lord))]
                    .slice(0, 2)
                    .map((x) => x.segment)
                    .join("")}
                </span>
              )
            );
          })}
        </div>
      )}
      <p className="note">{t("Turn the toothed outer wheel, or use the slider. One turn is one year.")}</p>
      <div className="actions">
        <button onClick={() => setDays(0)}>{t("Birth")}</button>
        {today < LIFE_DAYS && <button onClick={() => setDays(today)}>{t("Today")}</button>}
      </div>
      {birth.status !== "exact" && (
        <p className="note">
          {birth.status === "ambiguous"
            ? t("The clocks went back that night, so this time happened twice. The first is used.")
            : t("The clocks went forward over this time, so it did not exist on that day. Check the birth time.")}
        </p>
      )}
      {chart.lagna ? (
        <p>
          {t("Lagna")}: {t(RASHIS[chart.lagna.sign])} {deg(chart.lagna.lon)}.{" "}
          {chart.lagna.changesWithinMinutes && (
            <strong>
              {t("It changes sign within {minutes} min of this birth time, so check the time carefully.", {
                minutes: chart.lagna.changesWithinMinutes,
              })}
            </strong>
          )}
        </p>
      ) : (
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
          </tr>
        </thead>
        <tbody>
          {GRAHAS.map((g) => position(g, date)).map((p) => (
            <tr key={p.graha}>
              <th scope="row">{t(p.graha)}</th>
              <td>
                {t(RASHIS[p.sign])} {deg(p.lon)}
                {p.retrograde && p.graha !== "Rahu" && p.graha !== "Ketu" && <span title={t("Retrograde")}> {t("R")}</span>}
              </td>
              <td>
                {t(NAKSHATRAS[p.nakshatra])} {p.pada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
