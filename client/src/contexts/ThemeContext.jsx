import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = "devo-theme";
const PALETTE_STORAGE_KEY = "devo-palette";

const VALID_PALETTES = ["violet", "ocean", "emerald", "gold", "minimal"];

const getInitialTheme = () => {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "dark" || saved === "light") {
            return saved;
        }
    } catch {
        // Ignore storage errors
    }
    return "light";
};

const getInitialPalette = () => {
    try {
        const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
        if (VALID_PALETTES.includes(saved)) {
            return saved;
        }
    } catch {
        // Ignore storage errors
    }
    return "violet";
};

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);
    const [palette, setPalette] = useState(getInitialPalette);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // Ignore storage errors
        }
    }, [theme]);

    useEffect(() => {
        document.documentElement.setAttribute("data-palette", palette);
        try {
            localStorage.setItem(PALETTE_STORAGE_KEY, palette);
        } catch {
            // Ignore storage errors
        }
    }, [palette]);

    const changeTheme = useCallback((newTheme) => {
        if (newTheme !== "light" && newTheme !== "dark") {
            return;
        }
        setTheme(newTheme);
    }, []);

    const changePalette = useCallback((newPalette) => {
        if (!VALID_PALETTES.includes(newPalette)) {
            return;
        }
        setPalette(newPalette);
    }, []);

    return (
        <ThemeContext.Provider
            value={{
                theme,
                setTheme: changeTheme,
                palette,
                setPalette: changePalette,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useTheme must be used within a ThemeProvider"
        );
    }

    return context;
}
