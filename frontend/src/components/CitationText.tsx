"use client";

import { useState } from "react";
import { formatCitation } from "@/lib/citation-format";

export function CitationText({ text }: { text: string }) {
    const [original, setOriginal] = useState(false);
    const blocks = formatCitation(text);
    const includesForm = /FORM\s+(?:No\.?\s*)?\d+\b/i.test(text);
    return (
        <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-300">
                <span>{includesForm ? "This excerpt includes prescribed form text." : "Line breaks and spacing adjusted for reading."}</span>
                <button type="button" onClick={() => setOriginal(!original)}
                    aria-pressed={original} className="font-semibold text-orange-700 dark:text-orange-300 underline underline-offset-4">
                    {original ? "Show readable text" : "Show original text"}
                </button>
            </div>
            {original ? (
                <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-sm leading-7">{text}</pre>
            ) : (
                <div className="space-y-4 break-words text-left text-base leading-7 text-zinc-700 dark:text-zinc-200">
                    {blocks.map((block, index) => block.heading
                        ? <p key={index} className="border-t border-orange-100 dark:border-orange-900 pt-4 font-semibold text-zinc-900 dark:text-zinc-100">{block.text}</p>
                        : <p key={index}>{block.text}</p>)}
                </div>
            )}
        </div>
    );
}
