"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import en from "@/i18n/en.json";
import hi from "@/i18n/hi.json";
import mr from "@/i18n/mr.json";
import ta from "@/i18n/ta.json";

export type Language = "en" | "hi" | "mr" | "ta";

type TranslationsType = typeof en;

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: TranslationsType;
}

const translations: Record<Language, TranslationsType> = {
    en,
    hi,
    mr,
    ta,
};

const languageNames: Record<Language, string> = {
    en: "English",
    hi: "हिंदी (Hindi)",
    mr: "मराठी (Marathi)",
    ta: "தமிழ் (Tamil)",
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>("en");

    useEffect(() => {
        const stored = localStorage.getItem("language") as Language | null;
        if (stored && translations[stored]) {
            setLanguageState(stored);
            document.documentElement.lang = stored;
        }
    }, []);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem("language", lang);
        document.documentElement.lang = lang;
    };

    return (
        <LanguageContext.Provider
            value={{
                language,
                setLanguage,
                t: translations[language],
            }}
        >
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextType {
    const context = useContext(LanguageContext);
    if (!context) {
        return {
            language: "en",
            setLanguage: () => {},
            t: en,
        };
    }
    return context;
}

export { languageNames };
