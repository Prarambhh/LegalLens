export interface CitationBlock {
    text: string;
    heading: boolean;
}

// Reflow PDF line wrapping without rewriting words, numbering or blank fields.
export function formatCitation(text: string): CitationBlock[] {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const blocks: CitationBlock[] = [];
    let paragraph: string[] = [];
    const flush = () => {
        if (paragraph.length) blocks.push({ text: paragraph.join(" "), heading: false });
        paragraph = [];
    };
    const startsClause = /^(?:\([a-zA-Z0-9]+\)|(?:First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Explanation|Exception|Illustrations?)[.\s—–:-])/;
    const form = /^FORM\s+(?:No\.?\s*)?\d+\b/i;
    const uppercaseHeading = (line: string) =>
        /[A-Z]/.test(line) && !/[a-z]/.test(line) && line.length < 160;

    for (const raw of lines) {
        const line = raw.replace(/[\t\u00a0 ]+/g, " ").trim();
        if (!line) {
            flush();
        } else if (form.test(line) || uppercaseHeading(line)) {
            flush();
            blocks.push({ text: line, heading: true });
        } else {
            if (startsClause.test(line) || /^\((?:See|Signature|Seal)\b/.test(line)
                || /^Dated\b/.test(line) || /^[_—–-]{3,}$/.test(line)) flush();
            paragraph.push(line);
        }
    }
    flush();
    return blocks;
}
