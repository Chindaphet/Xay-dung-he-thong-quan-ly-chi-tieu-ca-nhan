import { useContext } from "react";
import CurrencyContext from "../contexts/CurrencyContextValue";

function useCurrency() {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error("useCurrency must be used within CurrencyProvider.");
    }
    return context;
}

export default useCurrency;
