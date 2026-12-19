import { FileText, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Evidence } from "@/lib/api";

export interface Exhibit extends Evidence {
  filename: string;
  notes: string;
}

export function makeExhibit(
  filename: string,
  result: Evidence,
  labelsText: { names: string; dates: string; amounts: string } = { names: "Names", dates: "Dates", amounts: "Amounts" }
): Exhibit {
  const facts = [
    [labelsText.names, result.names],
    [labelsText.dates, result.dates],
    [labelsText.amounts, result.amounts],
  ] as const;
  const labels = facts.map(([label, values]) =>
    values.length ? `${label}: ${values.join(", ")}` : ""
  ).filter(Boolean).join("\n");
  const excerpt = result.text.length > 500 ? result.text.slice(0, 500) + "…" : result.text;
  const notes = [labels.slice(0, 950), excerpt].filter(Boolean).join("\n\n");
  return { ...result, filename, notes };
}

interface Props {
  files: Exhibit[];
  onChange: (files: Exhibit[]) => void;
  onUpload: (file: File) => void;
  busy: boolean;
}

export default function EvidencePanel({ files, onChange, onUpload, busy }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();
  const disabled = busy || files.length >= 5;

  const factLabels: Record<"names" | "dates" | "amounts", string> = {
    names: t.case.names,
    dates: t.case.dates,
    amounts: t.case.amounts,
  };

  return (
    <div className="space-y-5">
      <p className="case-muted">{t.case.evidenceIntro}</p>
      <input ref={input} hidden type="file" accept=".png,.jpg,.jpeg,.webp,.pdf,.docx,.txt"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onUpload(file);
        }} />
      <button type="button" disabled={disabled}
        onDragOver={event => event.preventDefault()}
        onDrop={event => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (!disabled && file) onUpload(file);
        }}
        onClick={() => input.current?.click()}
        className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 p-7 enabled:hover:bg-slate-50 dark:border-slate-600 dark:enabled:hover:bg-slate-800">
        <Upload size={26} />
        <span className="font-semibold">{files.length >= 5 ? t.case.fiveFilesAdded : t.case.chooseOrDrop}</span>
        <span className="case-muted">{t.case.fileTypesHint}</span>
        <span className="case-muted">{t.case.pageLimitsHint}</span>
      </button>

      {files.map((file, i) => (
        <section key={i} className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <FileText className="shrink-0" size={18} />
            <h3 className="min-w-0 flex-1">{file.filename}</h3>
            <button disabled={busy} className="case-link text-red-600 dark:text-red-400"
              onClick={() => onChange(files.filter((_, index) => index !== i))}
              aria-label={`${t.case.remove} ${file.filename}`}><Trash2 size={16} /> {t.case.remove}</button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {(["names", "dates", "amounts"] as const).map(key => (
              <div key={key} className="contents">
                <dt className="font-semibold">{factLabels[key]}</dt>
                <dd>{file[key].join(" · ") || t.case.noneDetected}</dd>
              </div>
            ))}
          </dl>
          <details>
            <summary className="cursor-pointer text-sm font-semibold">
              {file.used_ocr ? t.case.reviewOcrText : t.case.reviewExtractedText}
            </summary>
            <p className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800">{file.text}</p>
          </details>
          {file.limited && <p className="case-muted">{t.case.limitedChars}</p>}
          <label className="block text-sm font-semibold">
            {t.case.evidenceNotes}
            <span className="case-muted my-1 block font-normal">
              {t.case.evidenceNotesHint}
            </span>
            <textarea rows={5} maxLength={1500} disabled={busy} className="font-normal" value={file.notes}
              onChange={event => onChange(files.map((item, index) =>
                i === index ? { ...item, notes: event.target.value } : item
              ))} />
          </label>
          {!file.notes.trim() && <p className="case-muted">{t.case.excludedUntilNotes}</p>}
        </section>
      ))}
    </div>
  );
}
