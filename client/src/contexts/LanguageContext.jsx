
import { useCallback, useEffect, useMemo, useState } from "react";
import LanguageContext from "./LanguageContextValue";
import en from "../locales/en/translation";
import vi from "../locales/vi/translation";
import th from "../locales/th/translation";

const translations = {
    en,
    vi,
    th,
};

const lookup = (code, keys) => {
    let value = translations[code];
    for (const part of keys) {
        value = value?.[part];
    }
    return typeof value === "string" ? value : undefined;
};

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState(() => {
        const savedLanguage = localStorage.getItem("language");
        return translations[savedLanguage]
            ? savedLanguage
            : "en";
    });

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const changeLanguage = useCallback((languageCode) => {
        if (!translations[languageCode]) {
            return;
        }
        setLanguage(languageCode);
        localStorage.setItem("language", languageCode);
    }, []);

    // Translate a key, falling back to English, optional fallback text, or the key itself.
    const t = useCallback(
        (key, fallback) => {
            const keys = key.split(".");
            return (
                lookup(language, keys) ??
                lookup("en", keys) ??
                (typeof fallback === "string" ? fallback : key)
            );
        },
        [language]
    );

    const value = useMemo(
        () => ({
            language,
            changeLanguage,
            t,
        }),
        [language, changeLanguage, t]
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}
