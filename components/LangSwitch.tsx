import { LANGS, lang, type Lang } from "@/lib/i18n";

export function LangSwitch({ onPick }: { onPick: (l: Lang) => void }) {
  return (
    <div className="langs" role="group" aria-label="Language">
      {(Object.keys(LANGS) as Lang[]).map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={l === lang()} onClick={() => onPick(l)}>
          {LANGS[l]}
        </button>
      ))}
    </div>
  );
}
