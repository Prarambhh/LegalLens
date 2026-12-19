import { ArrowRight, ListChecks } from "lucide-react";
import type { Guidance } from "@/lib/api";

interface Props {
  guidance: Guidance | null;
  plan: boolean;
  disabled: boolean;
  completed: number[];
  onToggle: (index: number) => void;
  onGenerate: () => void;
  next: () => void;
}

export default function GuidancePanel({ guidance, plan, disabled, completed, onToggle, onGenerate, next }: Props) {
  if (!guidance) {
    return (
      <div className="space-y-6">
        <p className="case-muted">
          {plan
            ? "Get an ordered checklist for your situation. Mark steps complete as you go."
            : "Describe what happened and add any evidence. Get a plain-language overview and see which Indian laws may be relevant."}
        </p>
        <ul className="space-y-3">
          {(plan ? ["Who to contact", "What to prepare or file", "When to follow up"]
            : ["A summary of your situation", "Relevant provisions from the law library", "Options and next steps"]
          ).map(label => (
            <li key={label} className="flex items-center gap-3">
              <ListChecks size={19} className="shrink-0 text-orange-600 dark:text-orange-400" /> {label}
            </li>
          ))}
        </ul>
        <button disabled={disabled} onClick={onGenerate} className="case-button">
          {plan ? "Create action plan" : "Explore legal options"} <ArrowRight size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p>{guidance.summary}</p>
      {guidance.limited_library && (
        <p className="case-muted rounded-xl bg-amber-50 p-4 dark:bg-amber-950/40">
          The full library returned no results. This review uses a limited index of BNS and BNSS topics.
        </p>
      )}
      {plan ? (
        <>
          <div className="case-muted flex items-center gap-4">
            <progress aria-label="Completed steps" className="h-2 min-w-0 flex-1 accent-orange-600" value={completed.length} max={guidance.steps.length} />
            {completed.length} of {guidance.steps.length} complete
          </div>
          <ol className="space-y-4">
            {guidance.steps.map((step, index) => (
              <li key={index} className="rounded-2xl border border-border p-5">
                <label className="flex cursor-pointer items-start gap-3 font-semibold">
                  <input type="checkbox" className="mt-1 size-5 shrink-0 accent-orange-600"
                    checked={completed.includes(index)} onChange={() => onToggle(index)} />
                  <span className={completed.includes(index) ? "line-through opacity-70" : ""}>
                    {index + 1}. {step.action}
                  </span>
                </label>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="font-semibold">Contact</dt><dd>{step.contact}</dd>
                  <dt className="font-semibold">Prepare</dt><dd>{step.documents}</dd>
                  <dt className="font-semibold">When</dt><dd>{step.timing}</dd>
                </dl>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <section className="space-y-3">
            <h3>Potentially relevant laws</h3>
            {!guidance.laws.length && (
              <p className="case-muted">No matching provision could be verified in the law library. Check applicable law with an advocate.</p>
            )}
            {guidance.laws.map(law => (
              <article key={law.source} className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800">
                <h4 className="font-semibold">{law.act} · § {law.section}</h4>
                <p className="my-2 text-sm">{law.relevance}</p>
                {law.url && <a className="text-sm underline" href={law.url} target="_blank" rel="noreferrer">
                  {law.title} · Open official section index
                </a>}
                {law.excerpt && <details className="case-muted">
                  <summary className="cursor-pointer font-medium">Source excerpt {law.title && `· ${law.title}`}</summary>
                  <p className="mt-2 whitespace-pre-wrap">{law.excerpt}</p>
                </details>}
              </article>
            ))}
          </section>
          <section>
            <h3>Options to consider</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {guidance.options.map((option, i) => <li key={i}>{option}</li>)}
            </ul>
          </section>
        </>
      )}
      <button onClick={next} className="case-button">
        {plan ? "Draft a document" : "View action plan"} <ArrowRight size={17} />
      </button>
    </div>
  );
}
