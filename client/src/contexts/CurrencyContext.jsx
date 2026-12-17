import { useCallback, useEffect, useMemo, useState } from "react";
import CurrencyContext from "./CurrencyContextValue";
import {
    FALLBACK_RATES,
    SUPPORTED_CURRENCIES,
    getExchangeRates,
    isZeroDecimalCurrency,
} from "../services/exchangeRates";

const STORAGE_CURRENCY_KEY = "devo_currency";
const STORAGE_FORMAT_KEY = "devo_number_format";
const STORAGE_ENABLED_KEY = "devo_enabled_currencies";

const VALID_FORMATS = ["vi-VN", "en-US"];

const normalizeEnabledCurrencies = (list) => {
    if (!Array.isArray(list)) return ["VND"];
    const unique = [];
    for (const code of list) {
        if (SUPPORTED_CURRENCIES.includes(code) && !unique.includes(code)) {
            unique.push(code);
        }
    }
    return unique.length > 0 ? unique : ["VND"];
};

export function CurrencyProvider({ children }) {
    const [enabledCurrencies, setEnabledCurrenciesState] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_ENABLED_KEY);
            return raw ? normalizeEnabledCurrencies(JSON.parse(raw)) : ["VND"];
        } catch {
            return ["VND"];
        }
    });

    const [currency, setCurrencyState] = useState(() => {
        const saved = localStorage.getItem(STORAGE_CURRENCY_KEY);
        return SUPPORTED_CURRENCIES.includes(saved) ? saved : "VND";
    });

    const [numberFormat, setNumberFormatState] = useState(() => {
        const saved = localStorage.getItem(STORAGE_FORMAT_KEY);
        return VALID_FORMATS.includes(saved) ? saved : "vi-VN";
    });

    const [rates, setRates] = useState(FALLBACK_RATES);
    const [ratesSource, setRatesSource] = useState("");
    const [ratesUpdatedAt, setRatesUpdatedAt] = useState(null);
    const [ratesLoading, setRatesLoading] = useState(false);
    const [isFallbackRates, setIsFallbackRates] = useState(false);

    const setCurrency = useCallback((next) => {
        if (!SUPPORTED_CURRENCIES.includes(next)) return;
        setCurrencyState(next);
        localStorage.setItem(STORAGE_CURRENCY_KEY, next);
    }, []);

    const setEnabledCurrencies = useCallback((nextList) => {
        const normalized = normalizeEnabledCurrencies(nextList);
        setEnabledCurrenciesState(normalized);
        try {
            localStorage.setItem(STORAGE_ENABLED_KEY, JSON.stringify(normalized));
        } catch {
            // Ignore storage errors
        }
        setCurrencyState((prev) => {
            if (normalized.includes(prev)) return prev;
            const fallback = normalized[0];
            localStorage.setItem(STORAGE_CURRENCY_KEY, fallback);
            return fallback;
        });
    }, []);

    const setNumberFormat = useCallback((next) => {
        if (!VALID_FORMATS.includes(next)) return;
        setNumberFormatState(next);
        localStorage.setItem(STORAGE_FORMAT_KEY, next);
    }, []);

    const loadRates = useCallback(async (forceRefresh = false) => {
        setRatesLoading(true);
        try {
            const result = await getExchangeRates({ forceRefresh });
            setRates(result.rates);
            setRatesSource(result.source);
            setRatesUpdatedAt(result.updatedAt);
            setIsFallbackRates(Boolean(result.isFallback));
        } finally {
            setRatesLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        getExchangeRates({ forceRefresh: false }).then((result) => {
            if (cancelled) return;
            setRates(result.rates);
            setRatesSource(result.source);
            setRatesUpdatedAt(result.updatedAt);
            setIsFallbackRates(Boolean(result.isFallback));
        });
        return () => {
            cancelled = true;
        };
    }, []);

    // VND per 1 unit of sourceCurrency (e.g., VND -> 1, USD -> ~25450, THB -> ~740)
    const getRateToVnd = useCallback(
        (sourceCurrency = "VND") => {
            if (sourceCurrency === "VND") return 1;
            const perVnd = rates[sourceCurrency];
            if (!perVnd || perVnd <= 0) {
                const fallback = FALLBACK_RATES[sourceCurrency] || 1;
                return 1 / fallback;
            }
            return 1 / perVnd;
        },
        [rates]
    );

    const convertToVnd = useCallback(
        (amountInSource, sourceCurrency = "VND") => {
            const numeric = Number(amountInSource) || 0;
            return Math.round(numeric * getRateToVnd(sourceCurrency) * 100) / 100;
        },
        [getRateToVnd]
    );

    const convertFromVnd = useCallback(
        (amountInVnd) => {
            const numeric = Number(amountInVnd) || 0;
            const rate = rates[currency] ?? 1;
            return numeric * rate;
        },
        [currency, rates]
    );

    // Format an amount stored in VND by converting to the user's display currency
    const formatCurrency = useCallback(
        (amountInVnd, options = {}) => {
            const converted = convertFromVnd(amountInVnd);
            const isZeroDecimal = isZeroDecimalCurrency(currency);
            try {
                return new Intl.NumberFormat(numberFormat, {
                    style: "currency",
                    currency,
                    minimumFractionDigits:
                        options.minimumFractionDigits ?? (isZeroDecimal ? 0 : 2),
                    maximumFractionDigits:
                        options.maximumFractionDigits ?? (isZeroDecimal ? 0 : 2),
                }).format(converted);
            } catch {
                return `${converted.toLocaleString(numberFormat)} ${currency}`;
            }
        },
        [convertFromVnd, currency, numberFormat]
    );

    // Format an exact amount in its own original currency (NO conversion)
    const formatExactCurrency = useCallback(
        (amount, currencyCode = "VND", options = {}) => {
            const code = SUPPORTED_CURRENCIES.includes(currencyCode)
                ? currencyCode
                : "VND";
            const isZeroDecimal = isZeroDecimalCurrency(code);
            const numeric = Number(amount) || 0;
            try {
                return new Intl.NumberFormat(numberFormat, {
                    style: "currency",
                    currency: code,
                    minimumFractionDigits:
                        options.minimumFractionDigits ?? (isZeroDecimal ? 0 : 2),
                    maximumFractionDigits:
                        options.maximumFractionDigits ?? (isZeroDecimal ? 0 : 2),
                }).format(numeric);
            } catch {
                return `${numeric.toLocaleString(numberFormat)} ${code}`;
            }
        },
        [numberFormat]
    );

    // Format an exact amount in its own original currency, plus converted display currency in parentheses when different
    // e.g. "$200.00 (5.090.000 ₫)"
    const formatWithConversion = useCallback(
        (originalAmount, originalCurrency = "VND", baseAmountVnd = null) => {
            const origCode = SUPPORTED_CURRENCIES.includes(originalCurrency)
                ? originalCurrency
                : "VND";
            const origFormatted = formatExactCurrency(originalAmount, origCode);
            if (origCode === currency) {
                return origFormatted;
            }
            const vndValue =
                baseAmountVnd !== null && baseAmountVnd !== undefined
                    ? Number(baseAmountVnd)
                    : convertToVnd(originalAmount, origCode);
            return `${origFormatted} (${formatCurrency(vndValue)})`;
        },
        [currency, formatExactCurrency, formatCurrency, convertToVnd]
    );

    const formatNumber = useCallback(
        (amountInVnd, options = {}) => {
            const converted = convertFromVnd(amountInVnd);
            const isZeroDecimal = isZeroDecimalCurrency(currency);
            return new Intl.NumberFormat(numberFormat, {
                minimumFractionDigits:
                    options.minimumFractionDigits ?? (isZeroDecimal ? 0 : 2),
                maximumFractionDigits:
                    options.maximumFractionDigits ?? (isZeroDecimal ? 0 : 2),
            }).format(converted);
        },
        [convertFromVnd, currency, numberFormat]
    );

    const value = useMemo(
        () => ({
            currency,
            setCurrency,
            enabledCurrencies,
            setEnabledCurrencies,
            numberFormat,
            setNumberFormat,
            rates,
            ratesSource,
            ratesUpdatedAt,
            ratesLoading,
            isFallbackRates,
            refreshRates: () => loadRates(true),
            getRateToVnd,
            convertToVnd,
            convertFromVnd,
            formatCurrency,
            formatExactCurrency,
            formatWithConversion,
            formatNumber,
        }),
        [
            currency,
            setCurrency,
            enabledCurrencies,
            setEnabledCurrencies,
            numberFormat,
            setNumberFormat,
            rates,
            ratesSource,
            ratesUpdatedAt,
            ratesLoading,
            isFallbackRates,
            loadRates,
            getRateToVnd,
            convertToVnd,
            convertFromVnd,
            formatCurrency,
            formatExactCurrency,
            formatWithConversion,
            formatNumber,
        ]
    );

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
}
