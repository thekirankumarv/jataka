import { t } from "@/lib/i18n";

export function Verdict({ good }: { good: boolean }) {
  return <span className={good ? "good" : "hard"}>{good ? t("Good") : t("Hard")}</span>;
}
