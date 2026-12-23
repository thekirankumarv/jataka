"use client";
import { useId, useState } from "react";
import type { Place } from "@/lib/places";
import { t, type Lang } from "@/lib/i18n";
import { localToUtc, type LocalInstant } from "@/lib/time";
import { LangSwitch } from "./LangSwitch";
import { PlaceSearch } from "./PlaceSearch";

export type Birth = LocalInstant & {
  lat: number;
  lon: number;
  place: string;
  zone: string;
  timeKnown: boolean;
  remember?: boolean;
};

export function BirthForm({ onSubmit, onLang }: { onSubmit: (b: Birth) => void; onLang: (l: Lang) => void }) {
  const id = useId();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [timeKnown, setTimeKnown] = useState(true);
  const [place, setPlace] = useState<Place | null>(null);
  const [manual, setManual] = useState(false);
  const [coords, setCoords] = useState({ lat: "", lon: "", zone: "Asia/Kolkata" });
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(false);

  function pick(p: Place | null) {
    setPlace(p);
    if (p) setError("");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const at = manual
      ? { lat: Number(coords.lat), lon: Number(coords.lon), zone: coords.zone, name: `${coords.lat}, ${coords.lon}` }
      : place;
    if (!at) return setError(t("Choose your birthplace from the list, or enter its coordinates."));
    if (manual && (!coords.lat || !coords.lon || !(Math.abs(at.lat) <= 66) || !(Math.abs(at.lon) <= 180)))
      return setError(t("Latitude must be between -66 and 66, and longitude between -180 and 180."));
    try {
      const instant = localToUtc(date, timeKnown ? time : "12:00", at.zone);
      if (+instant.utc > Date.now()) return setError(t("That birth time is in the future."));
      onSubmit({ ...instant, lat: at.lat, lon: at.lon, place: at.name, zone: at.zone, timeKnown, remember });
    } catch {
      setError(timeKnown ? t("Enter a full birth date and time.") : t("Enter a full birth date."));
    }
  }

  return (
    <form className="ask" onSubmit={submit} noValidate>
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG gains nothing from next/image */}
        <img src="/icons/logo.svg" alt="" width={44} height={44} />
        <strong>{t("Jataka")}</strong>
        <LangSwitch
          onPick={(l) => {
            setError("");
            onLang(l);
          }}
        />
      </header>
      <h1>{t("See the sky you were born under, and what the old books say about it")}</h1>
      <div className="row">
        <label htmlFor={`${id}d`}>{t("Born on")}</label>
        <input
          id={`${id}d`}
          type="date"
          min="1800-01-01"
          max="2100-12-31"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      <div className="row">
        <label htmlFor={`${id}t`}>{t("at")}</label>
        <input id={`${id}t`} type="time" value={time} disabled={!timeKnown} onChange={(e) => setTime(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={!timeKnown} onChange={(e) => setTimeKnown(!e.target.checked)} />
          {t("I don’t know the time")}
        </label>
      </div>
      {manual ? (
        <div className="row">
          <label htmlFor={`${id}la`}>{t("in")}</label>
          <input
            id={`${id}la`}
            inputMode="decimal"
            placeholder={t("Latitude")}
            aria-label={t("Latitude")}
            value={coords.lat}
            onChange={(e) => setCoords({ ...coords, lat: e.target.value })}
          />
          <input
            inputMode="decimal"
            placeholder={t("Longitude")}
            aria-label={t("Longitude")}
            value={coords.lon}
            onChange={(e) => setCoords({ ...coords, lon: e.target.value })}
          />
          <select
            aria-label={t("Time zone")}
            value={coords.zone}
            onChange={(e) => setCoords({ ...coords, zone: e.target.value })}
          >
            {[...new Set(["Asia/Kolkata", ...Intl.supportedValuesOf("timeZone")])].map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </div>
      ) : (
        <div className="row">
          <label htmlFor={`${id}p`}>{t("in")}</label>
          <PlaceSearch id={`${id}p`} onPick={pick} />
        </div>
      )}
      <button
        type="button"
        className="link"
        onClick={() => {
          setManual(!manual);
          setError("");
        }}
      >
        {manual ? t("Search for a town instead") : t("My town isn’t listed")}
      </button>
      <label className="check">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        {t("Remember me on this device")}
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" className="primary">
        {t("Cast my chart")}
      </button>
      <p className="fine">
        {t(
          "Everything is calculated on this device. Your birth details are never sent anywhere, and are saved only if you tick the box above.",
        )}
      </p>
    </form>
  );
}
