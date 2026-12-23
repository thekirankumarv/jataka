import { lang, t } from "@/lib/i18n";

/** The printed words. In Hindi and Kannada our translation leads, with the English it was made from beneath. */
export function Quote({ text }: { text: string }) {
  return (
    <>
      <blockquote>{t(text)}</blockquote>
      {lang() !== "en" && (
        <details className="original">
          <summary>{t("Translated for this site. See the book’s English")}</summary>
          <p lang="en">{text}</p>
        </details>
      )}
    </>
  );
}
