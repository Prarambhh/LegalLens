"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Scale } from "lucide-react";
import { useToolDirectory } from "@/components/CaseTools";
import { useLanguage } from "@/components/LanguageProvider";

export default function Home() {
  const [library, workspace, documents] = useToolDirectory();
  const { t } = useLanguage();
  return <div className="tool-home min-h-full">
    <section className="landing-hero">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 sm:px-12 lg:grid-cols-[1.4fr_1fr] lg:py-20">
        <div>
          <h1 className="max-w-3xl font-serif text-[clamp(3.2rem,6.2vw,6.15rem)] leading-[1.02] tracking-[-.055em]">{t.home.heroTitleLine1}<br /><em className="text-orange-700 dark:text-orange-300">{t.home.heroTitleLine2}</em></h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-stone-700 dark:text-stone-200">{t.home.heroSubtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="landing-primary" href="/research">{t.home.askQuestionCta} <ArrowRight size={17} /></Link>
            <Link className="landing-secondary" href="/case">{t.home.exploreOptionsCta}</Link>
          </div>
        </div>
        <div aria-hidden="true" className="law-books hidden lg:flex">
          {["BNS", "BNSS", "BSA"].map(code => <div key={code}><Scale size={26} /><span>{code}</span><i /></div>)}
        </div>
      </div>
    </section>

    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-12">
      <section aria-labelledby="library" className="grid gap-5 md:grid-cols-[.85fr_2fr] md:gap-12">
        <div><h2 id="library" className="landing-title">{t.home.exploreLawTitle}</h2>
          <p className="mt-3 max-w-xs text-muted-foreground">{t.home.exploreLawDesc}</p></div>
        <div className="grid gap-4">
          {library.tools.map(({ href, title, description, icon: Icon }) => <Link key={href} href={href} className="directory-card !flex-col">
            <Icon size={25} className="text-orange-700 dark:text-orange-300" /><h3 className="flex w-full items-center justify-between gap-2 font-heading text-xl font-semibold">{title}<ArrowUpRight size={17} /></h3>
            <p className="text-muted-foreground">{description}</p></Link>)}
        </div>
      </section>

      <section className="my-12 rounded-3xl border border-border bg-card px-6 py-8 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-5"><div><h2 className="landing-title">{t.home.workCaseTitle}</h2>
          <p className="mt-2 text-muted-foreground">{t.home.workCaseDesc}</p></div>
          <Link className="flex items-center gap-2 font-semibold underline underline-offset-4" href="/case">{t.home.openWorkspace} <ArrowRight size={16} /></Link></div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workspace.tools.map(({ href, title, description, icon: Icon }) => <Link key={href} href={href} className="group border-t border-border pt-5">
            <Icon size={23} className="text-orange-700 dark:text-orange-300" /><h3 className="my-2 font-heading text-lg font-semibold group-hover:underline">{title}</h3><p className="text-muted-foreground">{description}</p></Link>)}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-[.85fr_2fr] md:gap-12">
        <h2 className="landing-title">{t.home.prepareDocsTitle}</h2>
        <div className="grid gap-5">{documents.tools.map(({ href, title, description, icon: Icon }) => <Link href={href} key={href} className="directory-card"><Icon size={21} className="shrink-0" /><div><h3 className="font-heading text-lg font-semibold">{title}</h3><p className="mt-2 text-muted-foreground">{description}</p></div></Link>)}</div>
      </section>
    </div>
  </div>;
}
