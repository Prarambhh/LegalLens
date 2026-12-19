"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useRef } from "react";
import { ChevronDown, Globe, LayoutGrid, Menu, Moon, Scale, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useToolDirectory } from "./CaseTools";
import { useLanguage, languageNames, type Language } from "./LanguageProvider";

function Brand() {
  return <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight font-heading">
    <span className="grid size-9 place-items-center rounded-xl bg-orange-600 text-white"><Scale size={21} /></span>LegalLens
  </Link>;
}

function Links({ close }: { close?: () => void }) {
  const path = usePathname();
  const params = useSearchParams();
  const groups = useToolDirectory();
  const { t } = useLanguage();
  const current = path === "/case" ? "/case?tool=" + (params.get("tool") || "navigator") : path;
  return <nav aria-label="Tools" className="directory-nav">
    <Link href="/" onClick={close} aria-current={path === "/" ? "page" : undefined}><LayoutGrid size={17} /> {t.sidebar.allTools}</Link>
    {groups.map(group => <div key={group.title} className="mt-5">
      <h2>{group.title}</h2>
      {group.tools.map(({ href, title, icon: Icon }) => <Link href={href} key={href} onClick={close} aria-current={current === href ? "page" : undefined}>
        <Icon size={17} />{title}
      </Link>)}
    </div>)}
  </nav>;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = theme === "dark" ? t.sidebar.lightMode : t.sidebar.darkMode;
  return <button onClick={toggleTheme} aria-label={label} title={label}
    className="flex shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
    {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}<span className="hidden sm:inline">{label}</span>
  </button>;
}

function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage();
  return <label className="relative flex flex-1 items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5">
    <Globe size={15} /><select aria-label={t.sidebar.language} value={language} onChange={e => setLanguage(e.target.value as Language)} className="w-full appearance-none bg-card pe-4 text-sm">
      {Object.entries(languageNames).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
    </select><ChevronDown size={14} className="pointer-events-none absolute right-2" />
  </label>;
}

function Preferences() {
  return <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
    <LanguageSelect />
    <ThemeToggle />
  </div>;
}

export function Sidebar() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const home = usePathname() === "/";
  const { t } = useLanguage();
  return <>
    {!home && <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card lg:flex">
      <div className="px-6 py-7"><Brand /></div>
      <div className="flex-1 overflow-y-auto px-3"><Suspense><Links /></Suspense></div>
      <Preferences />
    </aside>}
    <header className={`flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-2.5 ${home ? "landing-nav lg:px-[7%] lg:py-4" : "lg:hidden"}`}>
      <div className="order-last ml-2 flex items-center gap-2">
        {home && <div className="hidden sm:block"><LanguageSelect /></div>}
        <ThemeToggle />
      </div>
      <Brand />{home && <nav aria-label={t.sidebar.featuredTools} className="ml-auto mr-8 hidden items-center gap-8 font-medium sm:flex"><Link href="/research">{t.home.legalResearch}</Link><Link href="/case">{t.sidebar.caseWorkspace}</Link></nav>}<button className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-medium" onClick={() => dialog.current?.showModal()}><Menu size={17} /> {t.sidebar.allTools}</button>
    </header>
    <dialog ref={dialog} aria-label={t.sidebar.allTools} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-72 max-w-full bg-card text-foreground backdrop:bg-black/45" onClick={e => { if (e.target === dialog.current) close(); }}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-5"><span className="font-heading text-xl font-semibold">{t.sidebar.exploreBrand}</span><button onClick={close} aria-label={t.sidebar.closeMenu} className="p-2"><X size={19} /></button></div>
        <div className="flex-1 overflow-y-auto px-3"><Suspense><Links close={close} /></Suspense></div><Preferences />
      </div>
    </dialog>
  </>;
}
