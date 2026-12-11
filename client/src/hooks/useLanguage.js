
import { useContext } from "react";
import LanguageContext from "../contexts/LanguageContextValue";

function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error(
            "useLanguage must be used within LanguageProvider."
        );
    }

    return context;
}

export default useLanguage;
