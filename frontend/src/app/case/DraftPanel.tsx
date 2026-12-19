import { Copy, Download, Zap } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { documentKinds, type DraftDetails } from "@/lib/api";

export interface SavedDraft {
  input: string;
  text: string;
  kind: DraftDetails["kind"];
}

interface Props {
  details: DraftDetails;
  onChange: (details: DraftDetails) => void;
  draft: SavedDraft | null;
  stale: boolean;
  onEdit: (text: string) => void;
  onGenerate: () => void;
  busy: boolean;
  ready: boolean;
}

export default function DraftPanel({ details, onChange, draft, stale, onEdit, onGenerate, busy, ready }: Props) {
  const [copyStatus, setCopyStatus] = useState("");
  const { t } = useLanguage();

  async function copy() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopyStatus(t.case.copied);
    } catch {
      setCopyStatus(t.case.copyManual);
    }
  }

  function download() {
    if (!draft) return;
    const url = URL.createObjectURL(new Blob([draft.text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `LegalLens-${draft.kind.toLowerCase().replace(" ", "-")}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-6">
      <fieldset disabled={busy} className="space-y-4">
        <legend className="mb-2 text-sm font-medium">{t.case.documentType}</legend>
        <div className="flex flex-wrap gap-2">
          {documentKinds.map(kind => (
            <button key={kind} aria-pressed={details.kind === kind}
              onClick={() => onChange({ ...details, kind })}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white dark:border-slate-600 dark:aria-pressed:bg-white dark:aria-pressed:text-slate-900">
              {t.case.documentKinds[kind]}
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium">
          {t.case.recipientLabel}
          <input className="mt-2 font-normal" placeholder={t.case.recipientPlaceholder} maxLength={200}
            value={details.recipient} onChange={event => onChange({ ...details, recipient: event.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          {t.case.goalLabel}
          <textarea className="mt-2 font-normal" rows={2} maxLength={500} placeholder={t.case.goalPlaceholder}
            value={details.goal} onChange={event => onChange({ ...details, goal: event.target.value })} />
        </label>
        <button className="case-button" disabled={!ready} onClick={() => {
          if (draft?.text && !window.confirm(t.case.replaceDraftConfirm)) return;
          setCopyStatus("");
          onGenerate();
        }}>
          <Zap size={17} /> {draft ? t.case.regenerateDraft : t.case.generateDraft}
        </button>
      </fieldset>

      {draft && (
        <div className="space-y-3 border-t border-border pt-5">
          <h3>{t.case.documentKinds[draft.kind]} {t.case.draftHeadingSuffix}</h3>
          {stale && <p role="status" className="font-medium text-amber-800 dark:text-amber-300">
            {t.case.staleNotice}
          </p>}
          <p className="case-muted">{t.case.editDisclaimer}</p>
          <textarea rows={16} aria-label={t.case.editDraftAria} value={draft.text} disabled={busy}
            onChange={event => { setCopyStatus(""); onEdit(event.target.value); }} />
          <div className="flex flex-wrap items-center gap-5">
            <button className="case-link" onClick={copy} disabled={!draft.text}><Copy size={16} />{t.case.copy}</button>
            <button className="case-link" onClick={download} disabled={!draft.text}><Download size={16} />{t.case.downloadTxt}</button>
            <span role="status" className="case-muted">{copyStatus}</span>
          </div>
        </div>
      )}
    </div>
  );
}
