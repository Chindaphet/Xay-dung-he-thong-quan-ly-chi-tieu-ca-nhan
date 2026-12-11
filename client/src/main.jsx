import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import { LanguageProvider } from "./contexts/LanguageContext.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { CurrencyProvider } from "./contexts/CurrencyContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <ErrorBoundary>
            <LanguageProvider>
                <ThemeProvider>
                    <CurrencyProvider>
                        <App />
                    </CurrencyProvider>
                </ThemeProvider>
            </LanguageProvider>
        </ErrorBoundary>
    </StrictMode>
);
