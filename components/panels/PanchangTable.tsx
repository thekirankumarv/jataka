import { useId, useMemo, useState } from "react";
import { PlaceSearch } from "@/components/PlaceSearch";
import { clockTime, isoDate, shortDate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { NAKSHATRAS } from "@/lib/jyotish";
import { YOGAS, karanaName, paksha, panchang, tithiName, type Slot, type Span } from "@/lib/panchang";

export type City = { name: string; lat: number; lon: number; zone: string };

export function PanchangTable({ day, city, setCity }: { day: Date; city: City; setCity: (c: City) => void }) {
  const id = useId();
  const [changing, setChanging] = useState(false);
  const date = isoDate(day);
  const p = useMemo(() => panchang(date, city), [date, city]);
  const time = (d: Date) => clockTime(new Date(Math.round(+d / 60_000) * 60_000), city.zone);
  const until = (d: Date) =>
    shortDate(d, city.zone) === shortDate(p!.sunrise, city.zone) ? time(d) : `${shortDate(d, city.zone)}, ${time(d)}`;
  const range = (s: Slot) => t("{from} to {to}", { from: time(s.from), to: time(s.to) });
  const limb = (spans: Span[], name: (i: number) => string) =>
    spans.map((s) => <div key={+s.until}>{t("{name} until {time}", { name: name(s.index), time: until(s.until) })}</div>);
  return (
    <section>
      <h3>{t("Panchang for {city}", { city: city.name })}</h3>
      {p ? (
        <table>
          <tbody>
            <tr>
              <th scope="row">{t("Sunrise")}</th>
              <td>{time(p.sunrise)}</td>
            </tr>
            <tr>
              <th scope="row">{t("Sunset")}</th>
              <td>{time(p.sunset)}</td>
            </tr>
            <tr>
              <th scope="row">{t("Tithi")}</th>
              <td>{limb(p.tithi, (i) => `${t(paksha(i))} ${t(tithiName(i))}`)}</td>
            </tr>
            <tr>
              <th scope="row">{t("Nakshatra")}</th>
              <td>{limb(p.nakshatra, (i) => t(NAKSHATRAS[i]))}</td>
            </tr>
            <tr>
              <th scope="row">{t("Yoga")}</th>
              <td>{limb(p.yoga, (i) => t(YOGAS[i]))}</td>
            </tr>
            <tr>
              <th scope="row">{t("Karana")}</th>
              <td>{limb(p.karana, (i) => t(karanaName(i)))}</td>
            </tr>
            <tr className="avoid">
              <th scope="row">{t("Rahu Kalam")}</th>
              <td>{range(p.rahu)}</td>
            </tr>
            <tr>
              <th scope="row">{t("Yamaganda")}</th>
              <td>{range(p.yamaganda)}</td>
            </tr>
            <tr>
              <th scope="row">{t("Gulika Kalam")}</th>
              <td>{range(p.gulika)}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p>{t("The Sun does not rise or set there on this date, so there is no panchang.")}</p>
      )}
      <button className="link" aria-expanded={changing} onClick={() => setChanging(!changing)}>
        {t("Change city")}
      </button>
      {changing && (
        <div className="row">
          <label htmlFor={id}>{t("City")}</label>
          <PlaceSearch
            id={id}
            onPick={(c) => {
              if (!c) return;
              setCity({ name: c.name, lat: c.lat, lon: c.lon, zone: c.zone });
              setChanging(false);
            }}
          />
        </div>
      )}
      <p className="note">
        {t(
          "From this sunrise to the next, in the city’s own time. Traditions differ on some limits, so your local almanac may be a few minutes apart.",
        )}
      </p>
    </section>
  );
}
