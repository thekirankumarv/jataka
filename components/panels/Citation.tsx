import { t } from "@/lib/i18n";
import { SAMHITA, SOURCE } from "@/lib/readings";

const BOOKS = { jataka: SOURCE, samhita: SAMHITA };

export function Citation({
  book = "jataka",
  chapter,
  stanza,
  quote = "",
  children,
}: {
  book?: keyof typeof BOOKS;
  chapter: number;
  stanza?: number;
  quote?: string;
  children?: React.ReactNode;
}) {
  const { title, edition, url } = BOOKS[book];
  return (
    <p className="cite">
      <a href={url} target="_blank" rel="noreferrer">
        {t(title)}
      </a>
      {", "}
      {stanza ? t("chapter {chapter}, stanza {stanza}", { chapter, stanza }) : t("chapter {chapter}", { chapter })}. {t(edition)}.{" "}
      {quote.includes("[…]") && t("[…] marks words left out here; the scan has them in full.")} {children}
    </p>
  );
}
