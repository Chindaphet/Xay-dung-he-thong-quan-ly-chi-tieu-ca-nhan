// Real-time exchange rate service (base currency: VND)
// Primary: ExchangeRate-API Open Access (https://open.er-api.com)
// Fallback: jsDelivr Currency API (Fawaz Ahmed open-source daily ECB/market feeds)

const CACHE_KEY = "devo_exchange_rates_v1";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const SUPPORTED_CURRENCIES = ["VND", "USD", "THB"];

// Fallback rates used only when all network endpoints are unreachable
export const FALLBACK_RATES = {
    VND: 1,
    USD: 1 / 25400,
    THB: 1 / 740,
};

const readCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.rates?.USD || !parsed?.rates?.THB || !parsed?.fetchedAt) {
            return null;
        }
        return parsed;
    } catch {
        return null;
    }
};

const writeCache = (payload) => {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch {
        // Ignore storage quota errors
    }
};

const fetchFromOpenErApi = async () => {
    const response = await fetch("https://open.er-api.com/v6/latest/VND", {
        cache: "no-store",
    });
    if (!response.ok) {
        throw new Error(`open.er-api.com returned ${response.status}`);
    }
    const data = await response.json();
    if (data?.result !== "success" || !data?.rates?.USD || !data?.rates?.THB) {
        throw new Error("Unexpected response from open.er-api.com");
    }

    return {
        rates: {
            VND: 1,
            USD: Number(data.rates.USD),
            THB: Number(data.rates.THB),
        },
        source: "ExchangeRate-API (open.er-api.com)",
        updatedAt: data.time_last_update_utc || new Date().toISOString(),
        fetchedAt: Date.now(),
        isFallback: false,
    };
};

const fetchFromJsDelivr = async () => {
    const response = await fetch(
        "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/vnd.json",
        { cache: "no-store" }
    );
    if (!response.ok) {
        throw new Error(`jsDelivr currency-api returned ${response.status}`);
    }
    const data = await response.json();
    const vndRates = data?.vnd;
    if (!vndRates?.usd || !vndRates?.thb) {
        throw new Error("Unexpected response from jsDelivr currency-api");
    }

    return {
        rates: {
            VND: 1,
            USD: Number(vndRates.usd),
            THB: Number(vndRates.thb),
        },
        source: "Currency API (jsDelivr)",
        updatedAt: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
        fetchedAt: Date.now(),
        isFallback: false,
    };
};

/**
 * Get live exchange rates (VND -> VND/USD/THB).
 * Uses 1-hour localStorage cache unless forceRefresh is true.
 */
export const getExchangeRates = async ({ forceRefresh = false } = {}) => {
    const cached = readCache();
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
        return cached;
    }

    try {
        const live = await fetchFromOpenErApi();
        writeCache(live);
        return live;
    } catch {
        try {
            const fallbackLive = await fetchFromJsDelivr();
            writeCache(fallbackLive);
            return fallbackLive;
        } catch {
            if (cached) {
                return cached;
            }
            return {
                rates: { ...FALLBACK_RATES },
                source: "Offline fallback",
                updatedAt: new Date().toISOString(),
                fetchedAt: Date.now(),
                isFallback: true,
            };
        }
    }
};
