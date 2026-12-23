"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import type { Transiting } from "@/lib/book/transits";
import { DAY, longDate } from "@/lib/dates";
import { lang as currentLang, setLang, t, type Lang } from "@/lib/i18n";
import { GRAHAS, castChart, position, type Graha } from "@/lib/jyotish";
import { lifeAreas } from "@/lib/life";
import { QUESTIONS, about, spells } from "@/lib/questions";
import { houseFrom, points, sadeSati } from "@/lib/transits";
import { BirthForm, type Birth } from "./BirthForm";
import { InstallApp, preparePwa } from "./InstallApp";
import { LangSwitch } from "./LangSwitch";
import type { Leaf } from "./Leaves";
import { PrintKundli } from "./PrintKundli";
import type { Stage } from "./Scene";
import { BirthSkyPanel, LIFE_DAYS } from "./panels/BirthSkyPanel";
import { KundliPanel, type Layout } from "./panels/KundliPanel";
import { ASKED, LifePanel } from "./panels/LifePanel";
import type { City } from "./panels/PanchangTable";
import { TimingPanel } from "./panels/TimingPanel";
import { TodayPanel } from "./panels/TodayPanel";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const SAVED = "jataka.birth";
const CITY = "jataka.city";
const LANG = "jataka.lang";
/** Ujjain, the prime meridian of classical Indian astronomy. */
const UJJAIN = { lat: 23.18, lon: 75.77 };
const VIEWS = [
  ["today", "Today"],
  ["readings", "Life"],
  ["timing", "Timing"],
  ["kundli", "Kundli"],
  ["instrument", "Birth sky"],
] as const;

/** Private browsing can refuse storage; the chart still works without it. */
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
const isPlace = (p: City | null) => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && typeof p.zone === "string";

function recall(): Birth | null {
  const b = read(SAVED);
  const utc = new Date(b?.utc);
  return isPlace(b) && Number.isFinite(b.offsetMinutes) && !Number.isNaN(+utc) ? { ...b, utc } : null;
}
function preferredLang(): Lang {
  const wanted = read(LANG) ?? navigator.language.slice(0, 2);
  return wanted === "hi" || wanted === "kn" ? wanted : "en";
}
async function applyLanguage(lang: Lang, font: string) {
  await setLang(lang);
  document.documentElement.lang = lang;
  await document.fonts.load(`40px ${font}`, "मेषಮೇಷA");
}

export function App() {
  const [ready, setReady] = useState<{ font: string; still: boolean; now: Date } | null>(null);
  const [birth, setBirth] = useState<Birth | null>(null);
  const [stage, setStage] = useState<Stage>("ask");
  const [days, setDays] = useState(0);
  const [area, setArea] = useState(ASKED);
  const [leaf, setLeaf] = useState(0);
  const [sign, setSign] = useState<number | null>(null);
  const [layout, setLayout] = useState<Layout>("lagna");
  const [graha, setGraha] = useState<Transiting>("Moon");
  const [when, setWhen] = useState<Date | null>(null);
  const [lang, setLangState] = useState<Lang>("en");
  const [city, setCity] = useState<City | null>(null);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    preparePwa();
    // Covers both our button and the browser's own print menu.
    const print = () => flushSync(() => setPrinting(true));
    addEventListener("beforeprint", print);
    const style = getComputedStyle(document.documentElement);
    const font = `${style.getPropertyValue("--font-tiro")}, ${style.getPropertyValue("--font-tiro-kn")}`;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    applyLanguage(preferredLang(), font)
      .catch(() => {})
      .then(() => {
        const saved = recall();
        const savedCity = read(CITY);
        setLangState(currentLang());
        setReady({ font, still, now: new Date() });
        if (saved) {
          setBirth(saved);
          setCity(isPlace(savedCity) ? savedCity : null);
          setStage("today");
        }
      });
    return () => removeEventListener("beforeprint", print);
  }, []);

  // A tab left open overnight should not keep showing yesterday.
  useEffect(() => {
    const wake = () => {
      if (!document.hidden)
        setReady((r) => (r && r.now.toDateString() !== new Date().toDateString() ? { ...r, now: new Date() } : r));
    };
    document.addEventListener("visibilitychange", wake);
    return () => document.removeEventListener("visibilitychange", wake);
  }, []);

  const chart = useMemo(() => (birth ? castChart(birth.utc, birth.lat, birth.lon, birth.timeKnown) : null), [birth]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- t() reads the chosen language
  const areas = useMemo(() => (chart && birth ? lifeAreas(chart, birth.timeKnown) : []), [chart, birth, lang]);
  const now = ready?.now;
  const leaves = useMemo<Leaf[]>(() => {
    if (!chart || !now) return [];
    if (area !== ASKED)
      return (areas.find((a) => a.id === area)?.readings ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        source: `${t("Brihat Jataka")}, ${t("chapter {chapter}, stanza {stanza}", { chapter: r.chapter, stanza: r.stanza })}`,
        back: t(r.quote),
      }));
    const all = spells(chart, now);
    return QUESTIONS.map((q) => {
      const next = about(q, all).find((s) => s.transit.favourable);
      return {
        id: q.id,
        title: t(q.title),
        source: `${t("Brihat Samhita")}, ${t("chapter {chapter}", { chapter: 104 })}`,
        back: next
          ? `${t("Next good stretch: {from} to {to}.", { from: next.from ? longDate(next.from) : t("Now"), to: longDate(next.transit.until) })} ${t(next.transit.summary)}`
          : t("The book names no favourable stretch for this in the time covered here."),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t() reads the chosen language
  }, [areas, area, chart, now, lang]);
  const passages = useMemo(() => (chart ? sadeSati(chart) : []), [chart]);
  const sure = useMemo(
    () =>
      !birth ||
      birth.timeKnown ||
      [-12, 12].every((h) => position("Moon", new Date(+birth.utc + h * 3_600_000)).sign === chart!.positions.Moon.sign),
    [birth, chart],
  );
  const heights = useMemo(() => {
    if (!chart) return null;
    if (stage === "today") return points(graha, chart);
    if (stage !== "timing") return null;
    const moon = chart.positions.Moon.sign;
    return Array.from({ length: 12 }, (_, sign) => ({ 12: 2.5, 1: 4, 2: 2.5 })[houseFrom(sign, moon)] ?? 0);
  }, [chart, graha, stage]);
  const { seats, mark } = useMemo(() => {
    if (!chart) return { seats: null, mark: null };
    const nav = layout === "navamsa";
    return {
      seats: Object.fromEntries(GRAHAS.map((g) => [g, nav ? chart.positions[g].navamsa : chart.positions[g].sign])) as Record<
        Graha,
        number
      >,
      mark:
        layout === "moon"
          ? chart.positions.Moon.sign
          : !chart.lagna
            ? null
            : nav
              ? Math.floor(chart.lagna.lon / (30 / 9)) % 12
              : chart.lagna.sign,
    };
  }, [chart, layout]);
  const date = useMemo(() => {
    if (!ready) return new Date(0);
    if (stage === "today" || stage === "timing") return when ?? ready.now;
    return !birth || stage === "casting" ? ready.now : new Date(+birth.utc + days * DAY);
  }, [ready, birth, stage, days, when]);

  function go(next: Stage) {
    setStage(next);
    setDays(0);
    setSign(null);
    setWhen(null);
  }
  function openArea(id: string) {
    setArea(id);
    setLeaf(0);
  }
  function pickLang(next: Lang) {
    applyLanguage(next, ready!.font)
      .then(() => {
        write(LANG, next);
        setLangState(next);
      })
      .catch(() => {});
  }
  function pickCity(next: City) {
    setCity(next);
    if (birth?.remember) write(CITY, next);
  }
  function savePdf() {
    const title = document.title;
    document.title = "jataka-kundli";
    window.print();
    document.title = title;
  }
  const done = birth && chart && seats && ready && stage !== "ask" && stage !== "casting";

  return (
    <main data-stage={stage}>
      <div className="canvas">
        {ready && (
          <Scene
            stage={stage}
            chart={chart}
            place={birth ?? UJJAIN}
            date={date}
            leaves={leaves}
            leaf={leaf}
            sign={sign}
            still={ready.still}
            font={ready.font}
            seats={seats}
            mark={stage === "today" || stage === "timing" ? chart!.positions.Moon.sign : mark}
            lang={lang}
            heights={heights}
            onCast={() => setStage((s) => (s === "casting" ? "instrument" : s))}
            onLeaf={setLeaf}
            onSign={setSign}
            onTurn={(d) =>
              stage === "today"
                ? setWhen((w) => new Date(+(w ?? ready.now) + d * DAY))
                : setDays((v) => Math.min(LIFE_DAYS, Math.max(0, v + d)))
            }
          />
        )}
      </div>
      {stage === "ask" && (
        <BirthForm
          onLang={pickLang}
          onSubmit={(b) => {
            write(SAVED, b.remember ? b : null);
            setCity(null);
            setBirth(b);
            setDays(0);
            openArea(ASKED);
            setStage("casting");
          }}
        />
      )}
      {stage === "casting" && birth && (
        <div className="casting">
          <p role="status">
            {t("Turning the sky back to {year}, over {place}", { year: birth.utc.getUTCFullYear(), place: birth.place })}
          </p>
          <button className="link" onClick={() => setStage("instrument")}>
            {t("Skip")}
          </button>
        </div>
      )}
      {done && (
        <section className="panel" aria-label={t("Your chart")} key={stage + lang}>
          <nav aria-label={t("Views")}>
            {VIEWS.map(([v, name]) => (
              <button key={v} aria-pressed={stage === v} onClick={() => go(v)}>
                {t(name)}
              </button>
            ))}
          </nav>
          {stage === "today" && (
            <TodayPanel
              chart={chart}
              now={ready.now}
              day={date}
              setDay={(d) => setWhen(new Date(+d + DAY / 2))}
              graha={graha}
              setGraha={setGraha}
              sure={sure}
              city={city ?? { name: birth.place, lat: birth.lat, lon: birth.lon, zone: birth.zone }}
              setCity={pickCity}
            />
          )}
          {stage === "readings" && (
            <LifePanel
              chart={chart}
              now={ready.now}
              sure={sure}
              areas={areas}
              area={area}
              setArea={openArea}
              leaf={leaf}
              setLeaf={setLeaf}
            />
          )}
          {stage === "timing" && <TimingPanel chart={chart} now={ready.now} sure={sure} sadeSati={passages} />}
          {stage === "kundli" && (
            <KundliPanel
              chart={chart}
              layout={layout}
              setLayout={(l) => {
                setLayout(l);
                setSign(null);
              }}
              seats={seats}
              mark={mark}
              sign={sign}
              setSign={setSign}
              onSave={savePdf}
            />
          )}
          {stage === "instrument" && (
            <BirthSkyPanel chart={chart} birth={birth} date={date} days={days} setDays={setDays} now={ready.now} />
          )}
          <footer>
            <LangSwitch onPick={pickLang} />
            <InstallApp />
            <button
              className="link"
              onClick={() => {
                write(SAVED, null);
                write(CITY, null);
                setBirth(null);
                go("ask");
              }}
            >
              {birth.remember ? t("Forget me and start again") : t("Cast another chart")}
            </button>
            <details>
              <summary>{t("How this is calculated")}</summary>
              <p>
                {t(
                  "Apparent geocentric positions from Astronomy Engine, Lahiri ayanamsa, mean lunar node, whole-sign houses, and Vimshottari dasha with a 365.25-day year. Planets, lagna, sign changes and panchang are tested against Swiss Ephemeris.",
                )}
              </p>
              <p>
                {t("Places")}: <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0). {t("Stars")}:{" "}
                <a href="https://github.com/astronexus/HYG-Database">HYG</a> (CC BY-SA 4.0).
              </p>
            </details>
          </footer>
        </section>
      )}
      {done && printing && <PrintKundli chart={chart} birth={birth} areas={areas} sadeSati={passages} now={ready.now} />}
    </main>
  );
}
