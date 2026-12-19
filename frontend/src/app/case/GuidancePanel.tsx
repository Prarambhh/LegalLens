import { ArrowRight, ListChecks } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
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
  const { t } = useLanguage();

  if (!guidance) {
    return (
      <div className="space-y-6">
        <p className="case-muted">
          {plan ? t.case.planIntro : t.case.navigatorIntro}
        </p>
        <ul className="space-y-3">
          {(plan ? t.case.planBullets : t.case.navigatorBullets).map(label => (
            <li key={label} className="flex items-center gap-3">
              <ListChecks size={19} className="shrink-0 text-orange-600 dark:text-orange-400" /> {label}
            </li>
          ))}
        </ul>
        <button disabled={disabled} onClick={onGenerate} className="case-button">
          {plan ? t.case.createActionPlan : t.case.exploreLegalOptions} <ArrowRight size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p>{guidance.summary}</p>
      {guidance.limited_library && (
        <p className="case-muted rounded-xl bg-amber-50 p-4 dark:bg-amber-950/40">
          {t.case.limitedLibraryNotice}
        </p>
      )}
      {plan ? (
        <>
          <div className="case-muted flex items-center gap-4">
            <progress aria-label={t.case.completedStepsLabel} className="h-2 min-w-0 flex-1 accent-orange-600" value={completed.length} max={guidance.steps.length} />
            {completed.length} {t.case.stepsCompletePrefix} {guidance.steps.length} {t.case.stepsCompleteSuffix}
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
                  <dt className="font-semibold">{t.case.contact}</dt><dd>{step.contact}</dd>
                  <dt className="font-semibold">{t.case.prepare}</dt><dd>{step.documents}</dd>
                  <dt className="font-semibold">{t.case.when}</dt><dd>{step.timing}</dd>
                </dl>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <section className="space-y-3">
            <h3>{t.case.relevantLaws}</h3>
            {!guidance.laws.length && (
              <p className="case-muted">{t.case.noVerifiedLaws}</p>
            )}
            {guidance.laws.map(law => (
              <article key={law.source} className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800">
                <h4 className="font-semibold">{law.act} · § {law.section}</h4>
                <p className="my-2 text-sm">{law.relevance}</p>
                {law.url && <a className="text-sm underline" href={law.url} target="_blank" rel="noreferrer">
                  {law.title} · {t.case.openOfficialIndex}
                </a>}
                {law.excerpt && <details className="case-muted">
                  <summary className="cursor-pointer font-medium">{t.case.sourceExcerpt} {law.title && `· ${law.title}`}</summary>
                  <p className="mt-2 whitespace-pre-wrap">{law.excerpt}</p>
                </details>}
              </article>
            ))}
          </section>
          <section>
            <h3>{t.case.optionsToConsider}</h3>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {guidance.options.map((option, i) => <li key={i}>{option}</li>)}
            </ul>
          </section>
        </>
      )}
      <button onClick={next} className="case-button">
        {plan ? t.case.draftDocument : t.case.viewActionPlan} <ArrowRight size={17} />
      </button>
    </div>
  );
}
