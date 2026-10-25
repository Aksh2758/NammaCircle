import { Languages } from "lucide-react";
import { LANGS } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export function LanguagePicker() {
  const { language, setLanguage, t } = useStore();
  return <label className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"><Languages size={16} aria-hidden /><select aria-label={t("lang.label")} className="field min-w-0 max-w-40 py-1.5" value={language} onChange={(e) => { const lang = LANGS.find((l) => l.code === e.target.value); if (lang) setLanguage(lang.code); }}>{LANGS.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}</select></label>;
}