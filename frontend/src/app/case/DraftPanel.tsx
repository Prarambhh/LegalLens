import { Copy, Download, Zap } from "lucide-react";
import { useState } from "react";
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

  async function copy() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select the draft text and copy it manually.");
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
        <legend className="mb-2 text-sm font-medium">Document type</legend>
        <div className="flex flex-wrap gap-2">
          {documentKinds.map(kind => (
            <button key={kind} aria-pressed={details.kind === kind}
              onClick={() => onChange({ ...details, kind })}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white dark:border-slate-600 dark:aria-pressed:bg-white dark:aria-pressed:text-slate-900">
              {kind}
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium">
          Recipient (optional)
          <input className="mt-2 font-normal" placeholder="Name or organization" maxLength={200}
            value={details.recipient} onChange={event => onChange({ ...details, recipient: event.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          What outcome do you want? (optional)
          <textarea className="mt-2 font-normal" rows={2} maxLength={500} placeholder="Describe the response or remedy you want."
            value={details.goal} onChange={event => onChange({ ...details, goal: event.target.value })} />
        </label>
        <button className="case-button" disabled={!ready} onClick={() => {
          if (draft?.text && !window.confirm("Replace the existing draft, including your edits?")) return;
          setCopyStatus("");
          onGenerate();
        }}>
          <Zap size={17} /> {draft ? "Regenerate draft" : "Generate draft"}
        </button>
      </fieldset>

      {draft && (
        <div className="space-y-3 border-t border-border pt-5">
          <h3>{draft.kind} draft</h3>
          {stale && <p role="status" className="font-medium text-amber-800 dark:text-amber-300">
            Your inputs have changed. This draft still reflects the earlier details.
          </p>}
          <p className="case-muted">Edit the draft and fill in any placeholders. Have an advocate check it before sending.</p>
          <textarea rows={16} aria-label="Edit draft" value={draft.text} disabled={busy}
            onChange={event => { setCopyStatus(""); onEdit(event.target.value); }} />
          <div className="flex flex-wrap items-center gap-5">
            <button className="case-link" onClick={copy} disabled={!draft.text}><Copy size={16} />Copy</button>
            <button className="case-link" onClick={download} disabled={!draft.text}><Download size={16} />Download .txt</button>
            <span role="status" className="case-muted">{copyStatus}</span>
          </div>
        </div>
      )}
    </div>
  );
}
