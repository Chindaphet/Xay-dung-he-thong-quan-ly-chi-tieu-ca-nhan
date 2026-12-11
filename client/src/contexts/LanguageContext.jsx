
import { useEffect, useState } from "react";
import LanguageContext from "./LanguageContextValue";
import en from "../locales/en/translation";
import vi from "../locales/vi/translation";
import th from "../locales/th/translation";

const translations = {
    en,
    vi,
    th,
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

    const changeLanguage = (languageCode) => {
        if (!translations[languageCode]) {
            return;
        }
        setLanguage(languageCode);
        localStorage.setItem("language", languageCode);
    };

    const lookup = (code, keys) => {
        let value = translations[code];
        for (const part of keys) {
            value = value?.[part];
        }
        return typeof value === "string" ? value : undefined;
    };

    // Translate a key, falling back to English and finally to the key itself.
    const t = (key) => {
        const keys = key.split(".");
        return lookup(language, keys) ?? lookup("en", keys) ?? key;
    };
    return (
        <LanguageContext.Provider
            value={{
                language,
                changeLanguage,
                t,
            }}
        >
            {children}
        </LanguageContext.Provider>
    );
}
