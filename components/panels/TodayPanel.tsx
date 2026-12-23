import { useMemo } from "react";
import type { Transiting } from "@/lib/book/transits";
import { DAY, clockTime, longDate, midnight, plusDays, shortDate, weekday } from "@/lib/dates";
import { nth, t, the } from "@/lib/i18n";
import { RASHIS, type Chart } from "@/lib/jyotish";
import { TRANSITING, moonDay, transit, type Transit } from "@/lib/transits";
import { Citation } from "./Citation";
import { PanchangTable, type City } from "./PanchangTable";
import { Quote } from "./Quote";
import { Verdict } from "./Verdict";

function Samhita({ t: hit }: { t: Transit }) {
  const graha = t(hit.graha);
  return (
    <>
      <Quote text={hit.quote} />
      <Citation book="samhita" chapter={104} stanza={hit.stanza} quote={hit.quote}>
        {hit.house === 1
          ? t("{graha} is in the same sign as your birth Moon.", { graha })
          : t("{graha} is in the {nth} sign from your birth Moon.", { graha, nth: nth(hit.house) })}
      </Citation>
    </>
  );
}

export function TodayPanel({
  chart,
  now,
  day,
  setDay,
  graha,
  setGraha,
  sure,
  city,
  setCity,
}: {
  chart: Chart;
  now: Date;
  day: Date;
  setDay: (d: Date) => void;
  graha: Transiting;
  setGraha: (g: Transiting) => void;
  sure: boolean;
  city: City;
  setCity: (c: City) => void;
}) {
  const today = midnight(now);
  const parts = useMemo(() => moonDay(chart, midnight(day), plusDays(day, 1)), [chart, day]);
  const slow = useMemo(
    () => TRANSITING.filter((g) => g !== "Moon").map((g) => transit(g, chart, new Date(+midnight(day) + DAY / 2))),
    [chart, day],
  );
  const month = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const d = plusDays(now, i);
        return { d, good: moonDay(chart, d, plusDays(d, 1)).map((p) => p.moon.favourable) };
      }),
    [chart, now],
  );
  const away = Math.round((+midnight(day) - +today) / DAY);
  const all = [parts[0].moon, ...slow];
  const open = all.find((p) => p.graha === graha)!;
  const label = away === 0 ? t("Today") : away === 1 ? t("Tomorrow") : away === -1 ? t("Yesterday") : weekday(day);
  return (
    <>
      <div className="stepper">
        <button aria-label={t("Previous day")} onClick={() => setDay(plusDays(day, -1))}>
          ‹
        </button>
        <h2>
          {label}, {shortDate(day)}
        </h2>
        <button aria-label={t("Next day")} onClick={() => setDay(plusDays(day, 1))}>
          ›
        </button>
      </div>
      {!sure && (
        <p className="warn">
          {t(
            "Without a birth time your Moon sign is uncertain, and daily readings are counted from it. Treat these as unreliable until you know the time.",
          )}
        </p>
      )}
      {parts.map((p) => (
        <div className="moment" key={+p.from}>
          <p>
            <Verdict good={p.moon.favourable} />{" "}
            {parts.length > 1 &&
              (+p.from === +midnight(day)
                ? t("Until {time}", { time: clockTime(p.to) })
                : t("From {time}", { time: clockTime(p.from) }))}
          </p>
          <p className="lead">{t(p.moon.summary)}</p>
        </div>
      ))}
      <p className="note">
        {t(
          "This comes from the Moon, the only planet that changes sign every two or three days. The slower planets below set the background.",
        )}
      </p>

      <PanchangTable day={day} city={city} setCity={setCity} />

      <h3>{t("Your next four weeks")}</h3>
      <div className="month">
        {month.map(({ d, good }) => (
          <button
            key={+d}
            aria-pressed={+d === +midnight(day)}
            onClick={() => setDay(d)}
            aria-label={`${shortDate(d)}: ${good.map((g) => (g ? t("Good") : t("Hard"))).join(", ")}`}
          >
            <span>{weekday(d, "narrow")}</span>
            {d.getDate()}
            <i>
              {good.map((g, i) => (
                <b key={i} className={g ? "good" : "hard"}>
                  {g ? "+" : "−"}
                </b>
              ))}
            </i>
          </button>
        ))}
      </div>

      <h3>{t("What each planet is doing for you")}</h3>
      <ul className="planets">
        {all.map((p) => (
          <li key={p.graha}>
            <button aria-expanded={p.graha === graha} onClick={() => setGraha(p.graha)}>
              <strong>{t(p.graha)}</strong> <Verdict good={p.favourable} />
              <span>{t(p.summary)}</span>
              <small>
                {t("In {sign} until {date}.", {
                  sign: t(RASHIS[p.sign]),
                  date: p.graha === "Moon" ? `${shortDate(p.until)}, ${clockTime(p.until)}` : longDate(p.until),
                })}{" "}
                {p.points !== null && t("Your score here: {points} of 8", { points: p.points })}
              </small>
            </button>
            {p.graha === graha && <Samhita t={open} />}
          </li>
        ))}
      </ul>
      {chart.lagna ? (
        <p className="note">
          {t(
            "The brass pillars show your own score for {graha} in each sign, from 0 to 8, using the Ashtakavarga tables in Brihat Jataka chapter 9. Above 4, good points outnumber bad ones. The two books use different methods, so they can disagree.",
            { graha: the(graha) },
          )}
        </p>
      ) : (
        <p className="note">{t("Personal scores need a birth time, so the pillars stay flat.")}</p>
      )}
      <p className="note">
        {t(
          "Stanza 46 adds that a good transit gives only as much as your current dasha allows, and stanza 53 that it fails when the planet is weak. This app does not weigh those for you.",
        )}
      </p>
    </>
  );
}
