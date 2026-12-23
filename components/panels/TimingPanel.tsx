import { useMemo, useState } from "react";
import { PERIODS } from "@/lib/book/life";
import { DAY, YEAR_DAYS, longDate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { RASHIS, antardashas, type Chart, type Graha } from "@/lib/jyotish";
import { transit, upcoming, type SadeSati, type Transit } from "@/lib/transits";
import { Citation } from "./Citation";
import { Quote } from "./Quote";
import { SadeSatiSection } from "./SadeSatiSection";
import { Verdict } from "./Verdict";

function PeriodText({ lord }: { lord: Graha }) {
  if (lord === "Rahu" || lord === "Ketu")
    return <p>{t("This book describes no period for {graha}, so there is nothing genuine to quote.", { graha: t(lord) })}</p>;
  const p = PERIODS[lord];
  return (
    <>
      <p>
        <span className="good">{t("When it goes well")}</span>
      </p>
      <Quote text={p.good} />
      <p>
        <span className="hard">{t("When it goes badly")}</span>
      </p>
      <Quote text={p.hard} />
      <Citation chapter={8} stanza={p.stanza} quote={p.good + p.hard} />
    </>
  );
}

export function TimingPanel({ chart, now, sure, sadeSati }: { chart: Chart; now: Date; sure: boolean; sadeSati: SadeSati[] }) {
  const maha = chart.dashas.find((d) => now >= d.start && now < d.end);
  const subs = useMemo(() => (maha ? antardashas(maha) : []), [maha]);
  const antar = subs.find((d) => now >= d.start && now < d.end);
  const [pick, setPick] = useState<Graha | null>(null);
  const lord = pick ?? maha?.lord;
  const slow = useMemo(() => (["Jupiter", "Saturn"] as const).map((g) => transit(g, chart, now)), [chart, now]);
  const next = useMemo(() => upcoming(chart, now, ["Jupiter", "Saturn"], new Date(+now + 3 * YEAR_DAYS * DAY)), [chart, now]);
  const soon = useMemo(() => upcoming(chart, now, ["Sun", "Venus", "Mars", "Mercury"], new Date(+now + 92 * DAY)), [chart, now]);
  const row = (when: string, key: number, p: Transit, sentence: string) => (
    <li key={`${p.graha}${key}`}>
      <strong>{when}</strong> <Verdict good={p.favourable} />
      <span>
        {sentence} {t(p.summary)}
      </span>
    </li>
  );
  const enters = ({ at, transit: p }: { at: Date; transit: Transit }) =>
    row(longDate(at), +at, p, t("{graha} enters {sign}.", { graha: t(p.graha), sign: t(RASHIS[p.sign]) }));
  return (
    <>
      <h2>{t("Your long seasons")}</h2>
      <p>{t("Jupiter and Saturn move slowly, so they mark good and hard stretches lasting months or years.")}</p>
      {!sure && (
        <p className="warn">{t("Without a birth time your Moon sign is uncertain, and all of these are counted from it.")}</p>
      )}
      <ul className="events">
        {slow.map((p) =>
          row(
            t("Now, until {date}", { date: longDate(p.until) }),
            +p.until,
            p,
            `${t("{graha} in {place}", { graha: t(p.graha), place: t(RASHIS[p.sign]) })}${t(".")}`,
          ),
        )}
        {next.map(enters)}
      </ul>
      <h3>{t("Next three months")}</h3>
      <ul className="events">{soon.map(enters)}</ul>
      <Citation book="samhita" chapter={104}>
        {t("Good or hard follows stanza 4. A date can repeat when a planet moves backwards and re-enters a sign.")}
      </Citation>

      <SadeSatiSection cycles={sadeSati} moon={chart.positions.Moon.sign} now={now} />

      <h2>{t("Your dasha")}</h2>
      {!chart.lagna ? (
        <p>{t("Dashas need a birth time. Without one the dates could be wrong by years.")}</p>
      ) : (
        <>
          {maha && antar && (
            <p>
              {t("You are in {maha} mahadasha until {mahaEnd}, and {antar} antardasha until {antarEnd}.", {
                maha: t(maha.lord),
                mahaEnd: longDate(maha.end),
                antar: t(antar.lord),
                antarEnd: longDate(antar.end),
              })}
            </p>
          )}
          <div className="tabs">
            {chart.dashas
              .filter((d) => d.end > chart.birth)
              .map((d) => (
                <button key={d.lord} aria-pressed={d.lord === lord} onClick={() => setPick(d.lord)}>
                  {t(d.lord)} {Math.max(d.start.getFullYear(), chart.birth.getFullYear())}
                </button>
              ))}
          </div>
          {lord && <PeriodText lord={lord} />}
          <p className="note">
            {t(
              "The dates use Vimshottari, the system most astrologers use today. The book’s descriptions were written for its own, older system of periods, so the match is by planet only. Whether a period goes well or badly depends on strengths this app does not judge.",
            )}
          </p>
          {maha && (
            <details>
              <summary>{t("All antardashas in {maha}", { maha: t(maha.lord) })}</summary>
              <ul className="events">
                {subs.map((s) => (
                  <li key={s.lord}>
                    <strong>{longDate(s.start)}</strong>
                    <span>
                      {t(s.lord)}
                      {s === antar && ` (${t("now")})`}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </>
  );
}
