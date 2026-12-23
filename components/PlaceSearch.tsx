import { useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { loadPlaces, loadVillages, searchPlaces, type Place } from "@/lib/places";

export function PlaceSearch({ id, onPick }: { id: string; onPick: (p: Place | null) => void }) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<Place[]>([]);
  const [cursor, setCursor] = useState(0);
  const [status, setStatus] = useState("");
  const latest = useRef("");

  async function search(q: string) {
    setQuery(q);
    onPick(null);
    latest.current = q;
    setStatus("");
    try {
      const all = await loadPlaces();
      if (latest.current !== q) return;
      setMatches(searchPlaces(q, all, []));
      setCursor(0);
      const villages = await loadVillages(q);
      if (latest.current !== q) return;
      const found = searchPlaces(q, all, villages);
      setMatches(found);
      if (q.trim().length > 2 && !found.length) setStatus(t("No place matches that. Try another spelling or the nearest town."));
    } catch {
      setStatus(t("The place list did not load. Check your connection and try again."));
    }
  }
  function choose(p: Place) {
    onPick(p);
    latest.current = "";
    setQuery(`${p.name}, ${p.detail}`);
    setMatches([]);
  }

  return (
    <div className="place">
      <input
        id={id}
        type="text"
        autoComplete="off"
        placeholder={t("City, town or village")}
        value={query}
        role="combobox"
        aria-expanded={matches.length > 0}
        aria-controls={`${id}l`}
        aria-autocomplete="list"
        aria-activedescendant={matches.length ? `${id}o${cursor}` : undefined}
        onFocus={() => {
          loadPlaces().catch(() => {});
        }}
        onChange={(e) => search(e.target.value)}
        onKeyDown={(e) => {
          if (!matches.length) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((cursor + (e.key === "ArrowDown" ? 1 : matches.length - 1)) % matches.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            choose(matches[cursor]);
          } else if (e.key === "Escape") setMatches([]);
        }}
      />
      {matches.length > 0 && (
        <ul id={`${id}l`} role="listbox">
          {matches.map((p, i) => (
            <li
              key={`${p.name}${p.lat},${p.lon}`}
              id={`${id}o${i}`}
              role="option"
              aria-selected={i === cursor}
              onPointerDown={(e) => {
                e.preventDefault();
                choose(p);
              }}
            >
              {p.name}
              {p.as && ` (${p.as})`} <span>{p.detail}</span>
            </li>
          ))}
        </ul>
      )}
      {status && (
        <p role="status" className="fine">
          {status}
        </p>
      )}
    </div>
  );
}
