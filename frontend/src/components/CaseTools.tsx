import { BookOpen, ClipboardList, Compass, FilePenLine, FileSearch, Files } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export const caseTools = [
  { id: "navigator", title: "AI Legal Navigator", description: "Describe what happened to understand your legal options.", icon: Compass },
  { id: "evidence", title: "Evidence Analyzer", description: "Extract names, dates and amounts from receipts, scans and screenshots.", icon: FileSearch },
  { id: "plan", title: "Smart Action Plans", description: "Build a checklist of whom to contact, what to prepare and when.", icon: ClipboardList },
  { id: "generator", title: "Document Generator", description: "Turn your account and evidence into a complaint, notice, letter or court filing.", icon: FilePenLine },
] as const;

export type Tool = typeof caseTools[number]["id"];

export function useToolDirectory() {
  const { t, language } = useLanguage();
  return [
    { title: "Law library", tools: [
      { href: "/research", title: t.home.legalResearch, description: language === "en" ? "Ask a question about Indian criminal law and read the sections behind the answer." : t.home.legalResearchDesc, icon: BookOpen },
    ] },
    { title: "Case workspace", tools: caseTools.map(tool => ({ ...tool, href: `/case?tool=${tool.id}` })) },
    { title: "Document tools", tools: [
      { href: "/documents", title: language === "en" ? "Document Review" : t.home.analyzeDocuments, description: language === "en" ? "Review clauses, flag potential risks and ask questions about an uploaded document." : t.home.analyzeDocumentsDesc, icon: Files },
    ] },
  ];
}
