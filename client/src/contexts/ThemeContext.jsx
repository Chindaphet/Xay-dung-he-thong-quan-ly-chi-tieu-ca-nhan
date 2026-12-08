
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from "react";

const ThemeContext = createContext(null);
const THEME_STORAGE_KEY = "devo-theme";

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

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // Ignore storage errors
        }
    }, [theme]);

    const changeTheme = useCallback((newTheme) => {
        if (newTheme !== "light" && newTheme !== "dark") {
            return;
        }

        setTheme(newTheme);
    }, []);

    return (
        <ThemeContext.Provider
            value={{
                theme,
                setTheme: changeTheme,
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
