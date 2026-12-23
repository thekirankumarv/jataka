import { useMemo } from "react";
import { longDate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { RASHIS, type Chart } from "@/lib/jyotish";
import { about, birthRule, shortlist, spells, type Question, type Spell } from "@/lib/questions";
import { Citation } from "./Citation";
import { Quote } from "./Quote";
import { Verdict } from "./Verdict";

function Spells({ title, list }: { title: string; list: Spell[] }) {
  if (!list.length) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul className="events">
        {shortlist(list).map(({ from, transit: p }) => (
          <li key={`${p.graha}${+p.until}`}>
            <strong>{t("{from} to {to}", { from: from ? longDate(from) : t("Now"), to: longDate(p.until) })}</strong>{" "}
            <Verdict good={p.favourable} />
            <span>{t(p.summary)}</span>
            <small>
              {t("{graha} in {place}", { graha: t(p.graha), place: t(RASHIS[p.sign]) })}: “{t(p.quote)}”{" "}
              {t("Stanza {stanza}.", { stanza: p.stanza })}
            </small>
          </li>
        ))}
      </ul>
    </>
  );
}

export function QuestionAnswer({
  question,
  chart,
  now,
  sure,
  openArea,
}: {
  question: Question;
  chart: Chart;
  now: Date;
  sure: boolean;
  openArea: (id: string) => void;
}) {
  const all = useMemo(() => spells(chart, now), [chart, now]);
  const found = about(question, all);
  const good = found.filter((s) => s.transit.favourable);
  const rule = birthRule(question, chart);
  return (
    <article>
      <h2>{t(question.ask)}</h2>
      {!sure && (
        <p className="warn">{t("Without a birth time your Moon sign is uncertain, and these dates are counted from it.")}</p>
      )}
      {!good.length && <p>{t("The book names no favourable stretch for this in the time covered here.")}</p>}
      <Spells title={t("Favourable stretches")} list={good} />
      <Spells title={t("Harder stretches")} list={found.filter((s) => !s.transit.favourable)} />
      <Citation book="samhita" chapter={104}>
        {t(
          "These are the stretches where the book itself mentions this subject: five years ahead for Jupiter and Saturn, one year for the Sun, Mercury, Venus and Mars.",
        )}
      </Citation>
      {rule && (
        <>
          <h3>{rule.title}</h3>
          <p>{rule.because}</p>
          <Quote text={rule.quote} />
          <Citation chapter={rule.chapter} stanza={rule.stanza} quote={rule.quote} />
        </>
      )}
      {question.area && (
        <div className="actions">
          <button onClick={() => openArea(question.area!)}>{t("Read what your birth chart says")}</button>
        </div>
      )}
      <p className="note">
        {t(
          "These are favourable and hard stretches, not promises. This app does not name a wedding date, say whether you will marry for love or by arrangement, or answer questions about health or lifespan, because these rules cannot tell you.",
        )}
      </p>
    </article>
  );
}
