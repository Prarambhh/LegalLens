import { BookOpen, ClipboardList, Compass, FilePenLine, FileSearch, Files } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export const caseTools = [
  { id: "navigator", icon: Compass },
  { id: "evidence", icon: FileSearch },
  { id: "plan", icon: ClipboardList },
  { id: "generator", icon: FilePenLine },
] as const;

export type Tool = typeof caseTools[number]["id"];

export function useCaseTools() {
  const { t } = useLanguage();
  return [
    { id: "navigator" as const, title: t.caseTools.navigator, description: t.caseTools.navigatorDesc, icon: Compass },
    { id: "evidence" as const, title: t.caseTools.evidence, description: t.caseTools.evidenceDesc, icon: FileSearch },
    { id: "plan" as const, title: t.caseTools.plan, description: t.caseTools.planDesc, icon: ClipboardList },
    { id: "generator" as const, title: t.caseTools.generator, description: t.caseTools.generatorDesc, icon: FilePenLine },
  ];
}

export function useToolDirectory() {
  const { t } = useLanguage();
  const tools = useCaseTools();
  return [
    {
      title: t.sidebar.lawLibrary,
      tools: [
        { href: "/research", title: t.home.legalResearch, description: t.caseTools.researchDesc, icon: BookOpen },
      ],
    },
    {
      title: t.sidebar.caseWorkspace,
      tools: tools.map(tool => ({ ...tool, href: `/case?tool=${tool.id}` })),
    },
    {
      title: t.sidebar.documentTools,
      tools: [
        { href: "/documents", title: t.caseTools.documentReview, description: t.caseTools.documentReviewDesc, icon: Files },
      ],
    },
  ];
}
