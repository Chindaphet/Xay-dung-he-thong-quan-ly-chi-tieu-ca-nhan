// Real-time exchange rate service (base currency: VND)
// Primary: ExchangeRate-API Open Access (https://open.er-api.com)
// Fallback: jsDelivr Currency API (Fawaz Ahmed open-source daily ECB/market feeds)

const CACHE_KEY = "devo_exchange_rates_v2";
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const PRIMARY_CURRENCIES = ["VND", "USD", "THB"];

// Curated global + ASEAN currencies with reliable live feeds and safe offline fallbacks
export const CURRENCY_CATALOG = [
    { code: "VND", symbol: "₫", name: "Vietnamese Dong", nameVi: "Đồng Việt Nam", nameTh: "ดองเวียดนาม", zeroDecimal: true, vndPerUnit: 1 },
    { code: "USD", symbol: "$", name: "US Dollar", nameVi: "Đô la Mỹ", nameTh: "ดอลลาร์สหรัฐ", zeroDecimal: false, vndPerUnit: 25400 },
    { code: "THB", symbol: "฿", name: "Thai Baht", nameVi: "Baht Thái Lan", nameTh: "บาทไทย", zeroDecimal: false, vndPerUnit: 740 },
    { code: "LAK", symbol: "₭", name: "Lao Kip", nameVi: "Kíp Lào", nameTh: "กีบลาว", zeroDecimal: true, vndPerUnit: 1.16 },
    { code: "EUR", symbol: "€", name: "Euro", nameVi: "Euro", nameTh: "ยูโร", zeroDecimal: false, vndPerUnit: 27400 },
    { code: "JPY", symbol: "¥", name: "Japanese Yen", nameVi: "Yên Nhật", nameTh: "เยนญี่ปุ่น", zeroDecimal: true, vndPerUnit: 165 },
    { code: "KRW", symbol: "₩", name: "South Korean Won", nameVi: "Won Hàn Quốc", nameTh: "วอนเกาหลีใต้", zeroDecimal: true, vndPerUnit: 18.2 },
    { code: "CNY", symbol: "¥", name: "Chinese Yuan", nameVi: "Nhân dân tệ", nameTh: "หยวนจีน", zeroDecimal: false, vndPerUnit: 3520 },
    { code: "GBP", symbol: "£", name: "British Pound", nameVi: "Bảng Anh", nameTh: "ปอนด์อังกฤษ", zeroDecimal: false, vndPerUnit: 32200 },
    { code: "SGD", symbol: "S$", name: "Singapore Dollar", nameVi: "Đô la Singapore", nameTh: "ดอลลาร์สิงคโปร์", zeroDecimal: false, vndPerUnit: 18900 },
    { code: "AUD", symbol: "A$", name: "Australian Dollar", nameVi: "Đô la Úc", nameTh: "ดอลลาร์ออสเตรเลีย", zeroDecimal: false, vndPerUnit: 16500 },
    { code: "CAD", symbol: "C$", name: "Canadian Dollar", nameVi: "Đô la Canada", nameTh: "ดอลลาร์แคนาดา", zeroDecimal: false, vndPerUnit: 18200 },
    { code: "CHF", symbol: "CHF", name: "Swiss Franc", nameVi: "Franc Thụy Sĩ", nameTh: "ฟรังก์สวิส", zeroDecimal: false, vndPerUnit: 28600 },
    { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", nameVi: "Ringgit Malaysia", nameTh: "ริงกิตมาเลเซีย", zeroDecimal: false, vndPerUnit: 5750 },
    { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", nameVi: "Rupiah Indonesia", nameTh: "รูเปียห์อินโดนีเซีย", zeroDecimal: true, vndPerUnit: 1.6 },
    { code: "PHP", symbol: "₱", name: "Philippine Peso", nameVi: "Peso Philippines", nameTh: "เปโซฟิลิปปินส์", zeroDecimal: false, vndPerUnit: 438 },
    { code: "KHR", symbol: "៛", name: "Cambodian Riel", nameVi: "Riel Campuchia", nameTh: "เรียลกัมพูชา", zeroDecimal: true, vndPerUnit: 6.25 },
    { code: "MMK", symbol: "K", name: "Myanmar Kyat", nameVi: "Kyat Myanmar", nameTh: "จ๊าตเมียนมา", zeroDecimal: true, vndPerUnit: 12.1 },
    { code: "TWD", symbol: "NT$", name: "New Taiwan Dollar", nameVi: "Đô la Đài Loan", nameTh: "ดอลลาร์ไต้หวัน", zeroDecimal: false, vndPerUnit: 785 },
    { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar", nameVi: "Đô la Hồng Kông", nameTh: "ดอลลาร์ฮ่องกง", zeroDecimal: false, vndPerUnit: 3260 },
    { code: "INR", symbol: "₹", name: "Indian Rupee", nameVi: "Rupee Ấn Độ", nameTh: "รูปีอินเดีย", zeroDecimal: false, vndPerUnit: 300 },
    { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar", nameVi: "Đô la New Zealand", nameTh: "ดอลลาร์นิวซีแลนด์", zeroDecimal: false, vndPerUnit: 15100 },
];

export const SUPPORTED_CURRENCIES = CURRENCY_CATALOG.map((item) => item.code);

export const CURRENCY_META = CURRENCY_CATALOG.reduce((acc, item) => {
    acc[item.code] = item;
    return acc;
}, {});

export const getCurrencyLabel = (code) => {
    const meta = CURRENCY_META[code];
    return meta ? `${meta.code} (${meta.symbol})` : code;
};

export const getCurrencyName = (code, language = "en") => {
    const meta = CURRENCY_META[code];
    if (!meta) return code;
    if (language === "th") return meta.nameTh;
    if (language === "vi") return meta.nameVi;
    return meta.name;
};

export const isZeroDecimalCurrency = (code) => Boolean(CURRENCY_META[code]?.zeroDecimal);

// Fallback rates (units of currency per 1 VND) used only when network endpoints fail
export const FALLBACK_RATES = CURRENCY_CATALOG.reduce((acc, item) => {
    acc[item.code] = 1 / item.vndPerUnit;
    return acc;
}, {});

const buildRatesMap = (rawRates, { lowercaseKeys = false } = {}) => {
    const rates = { VND: 1 };
    for (const item of CURRENCY_CATALOG) {
        if (item.code === "VND") continue;
        const key = lowercaseKeys ? item.code.toLowerCase() : item.code;
        const value = Number(rawRates?.[key]);
        rates[item.code] = Number.isFinite(value) && value > 0 ? value : FALLBACK_RATES[item.code];
    }
    return rates;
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
        rates: buildRatesMap(data.rates),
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
        rates: buildRatesMap(vndRates, { lowercaseKeys: true }),
        source: "Currency API (jsDelivr)",
        updatedAt: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
        fetchedAt: Date.now(),
        isFallback: false,
    };
};

/**
 * Get live exchange rates (base VND -> all supported currencies).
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
