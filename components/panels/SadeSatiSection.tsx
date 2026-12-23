import { TRANSITS } from "@/lib/book/transits";
import { longDate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { RASHIS } from "@/lib/jyotish";
import type { SadeSati } from "@/lib/transits";
import { Citation } from "./Citation";

const PHASES = [
  { house: 12, name: "First phase, 12th from your Moon" },
  { house: 1, name: "Middle phase, on your Moon sign" },
  { house: 2, name: "Last phase, 2nd from your Moon" },
];

export function SadeSatiSection({ cycles, moon, now }: { cycles: SadeSati[]; moon: number; now: Date }) {
  const focus = cycles.find((c) => c.until > now);
  const active = !!focus && focus.from <= now;
  const span = (c: { from: Date; until: Date }) => t("{from} to {to}", { from: longDate(c.from), to: longDate(c.until) });
  return (
    <>
      <h2>{t("Sade Sati")}</h2>
      <p>
        {t(
          "Saturn’s passage of about seven and a half years through the sign before your Moon sign, the Moon sign itself, and the one after it.",
        )}
      </p>
      {focus && (
        <>
          <p className="lead">
            {active
              ? t("You are in Sade Sati now, until {date}.", { date: longDate(focus.until) })
              : t("You are not in Sade Sati. The next begins on {date}.", { date: longDate(focus.from) })}
          </p>
          <ul className="events">
            {PHASES.map(({ house, name }) => {
              const parts = focus.parts.filter((p) => p.house === house);
              return (
                <li key={house}>
                  <strong>{t(name)}</strong>
                  <span>{t("Saturn in {sign}", { sign: t(RASHIS[(moon + house + 11) % 12]) })}</span>
                  {parts.map((p) => (
                    <span key={+p.from}>
                      {span(p)}
                      {p.from <= now && now < p.until && ` (${t("now")})`}
                    </span>
                  ))}
                  <small>“{t(TRANSITS.Saturn[house - 1][1])}”</small>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <details>
        <summary>{t("All Sade Sati periods in 100 years")}</summary>
        <ul className="inside">
          {cycles.map((c) => (
            <li key={+c.from}>{span(c)}</li>
          ))}
        </ul>
      </details>
      <Citation book="samhita" chapter={104} stanza={39} quote="[…]">
        {t(
          "Stanzas 39, 40 and 45 describe Saturn in these three signs. This translation does not use the name Sade Sati. A phase can repeat when Saturn moves backwards.",
        )}
      </Citation>
    </>
  );
}
