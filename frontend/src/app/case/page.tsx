"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, LoaderCircle, Paperclip, RotateCcw } from "lucide-react";
import { caseTools, type Tool } from "@/components/CaseTools";
import { languageNames, useLanguage, type Language } from "@/components/LanguageProvider";
import { apiClient, type Guidance, type DraftDetails, type Situation } from "@/lib/api";
import EvidencePanel, { makeExhibit, type Exhibit } from "./EvidencePanel";
import DraftPanel, { type SavedDraft } from "./DraftPanel";
import GuidancePanel from "./GuidancePanel";

const initialDetails: DraftDetails = { kind: "Complaint", recipient: "", goal: "" };

function Workspace() {
  const params = useSearchParams();
  const active = caseTools.find(item => item.id === params.get("tool")) ?? caseTools[0];
  const { language, setLanguage } = useLanguage();
  const [situation, setSituation] = useState("");
  const [files, setFiles] = useState<Exhibit[]>([]);
  const [assessment, setAssessment] = useState<{ input: string; result: Guidance } | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);
  const [details, setDetails] = useState(initialDetails);
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  const busy = Boolean(pending);
  const ready = situation.trim().length >= 10;
  const input: Situation = {
    situation: situation.trim(), language,
    evidence: files.filter(file => file.notes.trim()).map(({ filename, notes }) => ({ filename, notes })),
  };
  const inputKey = JSON.stringify(input);
  const draftInput = { ...input, ...details };
  const draftKey = JSON.stringify(draftInput);
  const guidance = assessment?.input === inputKey ? assessment.result : null;

  function switchTool(id: Tool) {
    setError("");
    if (active.id !== id) window.history.pushState(null, "", `/case?tool=${id}`);
    const focusPanel = ready && window.matchMedia("(max-width: 1023px)").matches;
    requestAnimationFrame(() => {
      document.getElementById(focusPanel ? "current-tool" : "case-tools")?.scrollIntoView({ block: "start" });
    });
  }

  function reset() {
    if (!window.confirm("Clear your situation, evidence, action plan and draft?")) return;
    setSituation("");
    setFiles([]);
    setAssessment(null);
    setCompleted([]);
    setDetails(initialDetails);
    setDraft(null);
    setError("");
  }

  async function run(message: string, task: () => Promise<void>) {
    setError("");
    setPending(message);
    try {
      await task();
    } catch (err) {
      setError(err instanceof Error && !(err instanceof TypeError)
        ? err.message : "Cannot reach LegalLens. Check the API connection and try again.");
    } finally {
      setPending("");
    }
  }

  function upload(file: File) {
    if (file.size > 10 * 1024 * 1024) return setError("Choose a file up to 10 MB.");
    if (file.name.length > 255) return setError("Shorten the filename to 255 characters or fewer.");
    run("Reading evidence and extracting facts…", async () => {
      const result = await apiClient.analyzeEvidence(file);
      setFiles([makeExhibit(file.name, result), ...files]);
    });
  }

  function generateGuidance() {
    run("Checking the law library and preparing your options and plan…", async () => {
      const result = await apiClient.guidance(input);
      setAssessment({ input: inputKey, result });
      setCompleted([]);
    });
  }

  function generateDraft() {
    run("Writing your draft…", async () => {
      const { text } = await apiClient.draft(draftInput);
      setDraft({ input: draftKey, text, kind: details.kind });
    });
  }

  return (
    <div className="case-background case-workspace min-h-full px-4 py-5 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex justify-end">
          <button className="case-link" disabled={busy} onClick={reset}><RotateCcw size={15} />Clear case</button>
        </div>
        <div className="mb-7 mt-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Case workspace</h1>
          <p className="case-muted mt-2">Your details stay with you across these four tools. Leaving or refreshing the workspace clears them.</p>
        </div>
        <nav id="case-tools" aria-label="Case tools" className="mb-6 grid scroll-mt-4 grid-cols-2 gap-2 rounded-3xl bg-white/80 p-2 shadow-sm lg:grid-cols-4 dark:bg-slate-900">
          {caseTools.map(({ id, title, icon: Icon }) => (
            <button key={id} disabled={busy} onClick={() => switchTool(id)}
              aria-current={id === active.id ? "page" : undefined}
              className="flex items-center justify-center gap-2 rounded-2xl px-2 py-3 text-sm font-semibold enabled:hover:bg-slate-100 aria-[current=page]:bg-slate-900 aria-[current=page]:text-white aria-[current=page]:enabled:hover:bg-slate-800 sm:text-base dark:enabled:hover:bg-slate-800 dark:aria-[current=page]:bg-white dark:aria-[current=page]:text-slate-900 dark:aria-[current=page]:enabled:hover:bg-slate-100">
              <Icon size={19} className="shrink-0" />{title}
            </button>
          ))}
        </nav>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          <aside className={`case-panel space-y-5 ${active.id === "evidence" ? "max-lg:order-last" : ""}`}>
            <h2><label htmlFor="situation">Your situation</label></h2>
            <textarea id="situation" rows={6} maxLength={3000} disabled={busy}
              placeholder="What happened? Include when, where in India, who was involved and what you want to resolve."
              value={situation} onChange={event => setSituation(event.target.value)} />
            <div className="case-muted -mt-3 flex justify-between gap-2">
              <span>{!ready && "Enter at least 10 characters"}</span><span>{situation.length}/3000</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="language" className="text-sm font-medium">Response language</label>
              <select id="language" disabled={busy} value={language} onChange={event => setLanguage(event.target.value as Language)}>
                {Object.entries(languageNames).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </select>
            </div>
            <div className="border-t border-border pt-4">
              <button className="case-link" disabled={busy} onClick={() => switchTool("evidence")}>
                <Paperclip size={17} /> {files.length ? `Review evidence (${input.evidence.length} included)` : "Add evidence (optional)"}
              </button>
              {files.map((file, i) => (
                <p key={i} className="case-muted mt-1">{file.filename}{!file.notes.trim() && " (excluded)"}</p>
              ))}
            </div>
            <p className="case-muted">LegalLens sends your inputs to Groq for AI processing. Omit private identifiers and account numbers.</p>
          </aside>

          <section id="current-tool" className="case-panel scroll-mt-4 space-y-5" aria-busy={busy}>
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-slate-900 text-white dark:bg-slate-700">
                <active.icon size={21} />
              </span>
              <h2>{active.title}</h2>
            </div>
            {pending && <p role="status" className="flex items-center gap-2 text-sm"><LoaderCircle size={17} className="shrink-0 animate-spin" />{pending}</p>}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
            {active.id === "evidence" ? (
              <>
                <EvidencePanel files={files} onChange={setFiles} onUpload={upload} busy={busy} />
                {files.length > 0 && <button className="case-button" disabled={busy} onClick={() => switchTool("navigator")}>
                  Continue to navigator <ArrowRight size={17} />
                </button>}
              </>
            ) : active.id === "generator" ? (
              <DraftPanel details={details} onChange={setDetails} draft={draft}
                stale={draft?.input !== draftKey} busy={busy} ready={ready}
                onEdit={text => draft && setDraft({ ...draft, text })} onGenerate={generateDraft} />
            ) : (
              <GuidancePanel guidance={guidance} plan={active.id === "plan"} disabled={!ready || busy}
                completed={completed} onGenerate={generateGuidance}
                onToggle={index => setCompleted(completed.includes(index)
                  ? completed.filter(i => i !== index) : [...completed, index])}
                next={() => switchTool(active.id === "plan" ? "generator" : "plan")} />
            )}
          </section>
        </div>
        <p className="case-muted py-8 text-center">AI-generated legal information can contain mistakes. Confirm laws, filing requirements and deadlines with a qualified advocate.</p>
      </div>
    </div>
  );
}

export default function CasePage() {
  return <Suspense fallback={<p className="p-8">Loading case workspace…</p>}><Workspace /></Suspense>;
}

