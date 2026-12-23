import { useEffect, useRef } from "react";
import type { Area } from "@/lib/life";
import type { Chart } from "@/lib/jyotish";
import { QUESTIONS } from "@/lib/questions";
import { t } from "@/lib/i18n";
import { Citation } from "./Citation";
import { QuestionAnswer } from "./QuestionAnswer";
import { Quote } from "./Quote";

export const ASKED = "asked";

export function LifePanel({
  chart,
  now,
  sure,
  areas,
  area,
  setArea,
  leaf,
  setLeaf,
}: {
  chart: Chart;
  now: Date;
  sure: boolean;
  areas: Area[];
  area: string;
  setArea: (id: string) => void;
  leaf: number;
  setLeaf: (i: number) => void;
}) {
  const a = areas.find((x) => x.id === area);
  const r = a?.readings[leaf];
  const list = a?.readings ?? QUESTIONS;
  const body = useRef<HTMLDivElement>(null);
  const shown = useRef(`${area}${leaf}`);

  useEffect(() => {
    if (shown.current === `${area}${leaf}`) return;
    shown.current = `${area}${leaf}`;
    body.current?.querySelector("h2")?.scrollIntoView({ block: "nearest" });
  }, [area, leaf]);

  return (
    <div ref={body}>
      <div className="tabs">
        {[{ id: ASKED, title: t("Most asked") }, ...areas].map((x) => (
          <button key={x.id} aria-pressed={x.id === area} onClick={() => setArea(x.id)}>
            {x.title}
          </button>
        ))}
      </div>
      {list.length > 1 && (
        <ol className="leaves">
          {list.map((x, i) => (
            <li key={x.id}>
              <button aria-pressed={i === leaf} onClick={() => setLeaf(i)}>
                {t(x.title)}
              </button>
            </li>
          ))}
        </ol>
      )}
      <p className="note">{t("Tap the open palm leaf to turn it over.")}</p>
      {!a && <QuestionAnswer question={QUESTIONS[leaf]} chart={chart} now={now} sure={sure} openArea={setArea} />}
      {r && (
        <article>
          <h2>{r.title}</h2>
          <p>{r.because}</p>
          <Quote text={r.quote} />
          <Citation chapter={r.chapter} stanza={r.stanza} quote={r.quote} />
          {r.notes.map((n) => (
            <p key={n} className="note">
              {n}
            </p>
          ))}
        </article>
      )}
      {a?.empty.map((e) => (
        <p key={e} className="note">
          {e}
        </p>
      ))}
      <details>
        <summary>{t("How to read these")}</summary>
        <p>
          {t(
            "These are the words of an ancient text in an old translation. It is tradition, not a proven prediction, and one passage often contradicts another.",
          )}
        </p>
        <p>{t("It was written about men of its time. Read “his wife” as “your partner”.")}</p>
        <p>
          {t(
            "Predictions of death, disability, serious illness and childlessness are left out, because no chart can tell you those. Rahu and Ketu have no readings, because these chapters do not describe them.",
          )}
        </p>
      </details>
    </div>
  );
}
