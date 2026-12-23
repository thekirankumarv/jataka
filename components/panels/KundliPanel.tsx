import { t } from "@/lib/i18n";
import { GRAHAS, RASHIS, type Chart, type Graha } from "@/lib/jyotish";
import { deg } from "@/lib/readings";
import { houseFrom } from "@/lib/transits";

export type Layout = "lagna" | "moon" | "navamsa";
export function KundliPanel({
  chart,
  layout,
  setLayout,
  seats,
  mark,
  sign,
  setSign,
  onSave,
}: {
  chart: Chart;
  layout: Layout;
  setLayout: (l: Layout) => void;
  seats: Record<Graha, number>;
  mark: number | null;
  sign: number | null;
  setSign: (s: number) => void;
  onSave: () => void;
}) {
  const s = sign ?? mark ?? chart.positions.Moon.sign;
  const inside = GRAHAS.filter((g) => seats[g] === s);
  const house = mark === null ? null : houseFrom(s, mark);
  return (
    <>
      <div className="tabs">
        {(
          [
            ["lagna", "Lagna"],
            ["moon", "Chandra"],
            ["navamsa", "Navamsa"],
          ] as const
        ).map(([id, name]) => (
          <button key={id} aria-pressed={layout === id} onClick={() => setLayout(id)}>
            {t(name)}
          </button>
        ))}
      </div>
      <h2>{house ? t("{sign}, house {house}", { sign: t(RASHIS[s]), house }) : t(RASHIS[s])}</h2>
      {mark === s && (
        <p>
          {layout === "lagna"
            ? t("This is your lagna, the sign rising in the east when you were born.")
            : layout === "moon"
              ? t("This is your Moon sign. In the Chandra chart, houses are counted from here.")
              : t("This is your navamsa lagna, from the ninth-part of the sign that was rising.")}{" "}
          {t("The red bar marks it.")}
        </p>
      )}
      {mark === null && <p>{t("Houses are not numbered here, because the lagna needs a birth time.")}</p>}
      {inside.length ? (
        <ul className="inside">
          {inside.map((g) => {
            const gaps = { graha: t(g), sign: t(RASHIS[chart.positions[g].sign]), degrees: deg(chart.positions[g].lon) };
            return (
              <li key={g}>
                {layout === "navamsa" ? t("{graha}, from {sign} {degrees}", gaps) : t("{graha} at {degrees}", gaps)}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>{t("No graha is in this sign.")}</p>
      )}
      <div className="signs">
        {RASHIS.map((r, i) => (
          <button key={r} aria-pressed={i === s} onClick={() => setSign(i)}>
            {t(r)}
          </button>
        ))}
      </div>
      <p className="note">{t("South Indian layout: the signs stay fixed and run clockwise. Tap a plate to open it.")}</p>
      <div className="actions">
        <button onClick={onSave}>{t("Save my kundli as a PDF")}</button>
      </div>
    </>
  );
}
