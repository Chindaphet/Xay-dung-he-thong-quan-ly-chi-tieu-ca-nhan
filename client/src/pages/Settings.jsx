
import { useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw, Search, ChevronDown, Check, Plus, X } from "lucide-react";
import useLanguage from "../hooks/useLanguage";
import useCurrency from "../hooks/useCurrency";
import Header from "../components/layout/Header";
import CustomSelect from "../components/common/CustomSelect";
import supportedLanguages from "../locales/languages";
import { useTheme } from "../contexts/ThemeContext";
import {
    CURRENCY_CATALOG,
    FALLBACK_RATES,
    PRIMARY_CURRENCIES,
    getCurrencyLabel,
    getCurrencyName,
} from "../services/exchangeRates";
import {
    getSettings,
    updateSettings,
    changePassword,
} from "../services/api";
import "../styles/settings.css";

function Settings({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onPasswordChanged,
    onNavigate,
    onLogout,
}) {
    const { language, changeLanguage, t } = useLanguage();
    const { theme, setTheme, palette, setPalette } = useTheme();
    const {
        setCurrency,
        enabledCurrencies,
        setEnabledCurrencies,
        setNumberFormat,
        rates,
        ratesSource,
        ratesUpdatedAt,
        ratesLoading,
        refreshRates,
    } = useCurrency();

    const [formData, setFormData] = useState({
        theme: "light",
        currency: "VND",
        numberFormat: "vi-VN",
        enabledCurrencies: enabledCurrencies || ["VND"],
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [passwordVisibility, setPasswordVisibility] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
    });

    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");

    const [currencyPickerOpen, setCurrencyPickerOpen] = useState(false);
    const [currencySearch, setCurrencySearch] = useState("");
    const currencyPickerRef = useRef(null);
    const currencySearchInputRef = useRef(null);

    useEffect(() => {
        if (!currencyPickerOpen) return;
        const focusTimer = setTimeout(() => {
            currencySearchInputRef.current?.focus();
        }, 40);

        const handleOutsideClick = (event) => {
            if (
                currencyPickerRef.current &&
                !currencyPickerRef.current.contains(event.target)
            ) {
                setCurrencyPickerOpen(false);
            }
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setCurrencyPickerOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        return () => {
            clearTimeout(focusTimer);
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [currencyPickerOpen]);

    const extraCurrencyOptions = useMemo(() => {
        const keyword = currencySearch.trim().toLowerCase();
        return CURRENCY_CATALOG.filter((item) => {
            if (PRIMARY_CURRENCIES.includes(item.code)) return false;
            if (!keyword) return true;
            return (
                item.code.toLowerCase().includes(keyword) ||
                item.name.toLowerCase().includes(keyword) ||
                item.nameVi.toLowerCase().includes(keyword) ||
                item.nameTh.toLowerCase().includes(keyword) ||
                item.symbol.toLowerCase().includes(keyword)
            );
        });
    }, [currencySearch]);

    const visibleCurrencyChips = useMemo(() => {
        const enabled = formData.enabledCurrencies || ["VND"];
        const extraEnabled = enabled.filter(
            (code) => !PRIMARY_CURRENCIES.includes(code)
        );
        return [...PRIMARY_CURRENCIES, ...extraEnabled];
    }, [formData.enabledCurrencies]);

    const rateDisplayCurrencies = useMemo(() => {
        const enabledNonVnd = (formData.enabledCurrencies || []).filter(
            (code) => code !== "VND"
        );
        return enabledNonVnd.length > 0 ? enabledNonVnd : ["USD", "THB"];
    }, [formData.enabledCurrencies]);
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    // Keep save requests in order to prevent older values
    // from overwriting newer settings.
    const saveQueueRef = useRef(Promise.resolve());
    const saveVersionRef = useRef(0);

    useEffect(() => {
        const loadSettings = async () => {
            try {
                setLoading(true);
                setError("");
                setSuccess("");

                const result = await getSettings();
                const settings = result.data.settings;
                const loadedEnabled =
                    Array.isArray(settings.enabled_currencies) &&
                    settings.enabled_currencies.length > 0
                        ? settings.enabled_currencies
                        : ["VND"];

                const loadedSettings = {
                    theme: settings.theme === "dark" ? "dark" : "light",
                    currency: loadedEnabled.includes(settings.currency)
                        ? settings.currency
                        : loadedEnabled[0],
                    numberFormat: settings.number_format,
                    enabledCurrencies: loadedEnabled,
                };

                setFormData(loadedSettings);
                setTheme(loadedSettings.theme);
                if (settings.palette) {
                    setPalette(settings.palette);
                }
                setEnabledCurrencies(loadedSettings.enabledCurrencies);
                setCurrency(loadedSettings.currency);
                setNumberFormat(loadedSettings.numberFormat);
            } catch {
                setError(t("settings.loadFailed"));
            } finally {
                setLoading(false);
            }
        };

        loadSettings();
    }, [t, setTheme, setPalette, setCurrency, setNumberFormat, setEnabledCurrencies]);

    const persistSettings = (updatedSettings) => {
        setError("");
        setSuccess("");
        setSaving(true);

        const currentVersion = ++saveVersionRef.current;
        saveQueueRef.current = saveQueueRef.current
            .catch(() => {})
            .then(async () => {
                await updateSettings(updatedSettings);

                if (currentVersion === saveVersionRef.current) {
                    setSuccess(t("settings.savedSuccessfully"));
                    setError("");
                    setSaving(false);
                }
            })
            .catch(() => {
                if (currentVersion === saveVersionRef.current) {
                    setError(t("settings.saveFailed"));
                    setSuccess("");
                    setSaving(false);
                }
            });
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        const updatedSettings = {
            ...formData,
            theme,
            [name]: value,
        };

        setFormData(updatedSettings);
        if (name === "theme") {
            setTheme(value);
        }
        if (name === "currency") {
            setCurrency(value);
        }
        if (name === "numberFormat") {
            setNumberFormat(value);
        }

        persistSettings(updatedSettings);
    };

    const handleToggleEnabledCurrency = (code) => {
        const current = formData.enabledCurrencies || ["VND"];
        const isActive = current.includes(code);

        // Always keep at least one currency active
        if (isActive && current.length <= 1) {
            return;
        }

        const nextEnabled = isActive
            ? current.filter((item) => item !== code)
            : [...current, code];

        const nextDisplayCurrency = nextEnabled.includes(formData.currency)
            ? formData.currency
            : nextEnabled[0];

        const updatedSettings = {
            ...formData,
            theme,
            currency: nextDisplayCurrency,
            enabledCurrencies: nextEnabled,
        };

        setFormData(updatedSettings);
        setEnabledCurrencies(nextEnabled);
        setCurrency(nextDisplayCurrency);
        persistSettings(updatedSettings);
    };

    const handleLanguageChange = (event) => {
        changeLanguage(event.target.value);
    };

    const handlePasswordInputChange = (event) => {
        const { name, value } = event.target;

        setPasswordData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setPasswordError("");
        setPasswordSuccess("");
    };

    const togglePasswordVisibility = (field) => {
        setPasswordVisibility((previous) => ({
            ...previous,
            [field]: !previous[field],
        }));
    };

    const isOAuthOnlyUser = user?.has_password === false;

    const handleChangePassword = async (event) => {
        event.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if (
            (!isOAuthOnlyUser && !passwordData.currentPassword) ||
            !passwordData.newPassword ||
            !passwordData.confirmPassword
        ) {
            setPasswordError(t("settings.passwordFieldsRequired"));
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setPasswordError(t("settings.passwordMinLength"));
            return;
        }

        if (passwordData.newPassword.length > 72) {
            setPasswordError(t("settings.passwordMaxLength"));
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError(t("settings.passwordMismatch"));
            return;
        }

        if (
            !isOAuthOnlyUser &&
            passwordData.currentPassword === passwordData.newPassword
        ) {
            setPasswordError(t("settings.passwordMustBeDifferent"));
            return;
        }

        try {
            setChangingPassword(true);
            await changePassword(passwordData);

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            setPasswordSuccess(t("settings.passwordChangedSuccessfully"));

            if (onPasswordChanged) {
                onPasswordChanged();
            }
        } catch (err) {
            setPasswordError(
                err.message || t("settings.changePasswordFailed")
            );
        } finally {
            setChangingPassword(false);
        }
    };

    const renderPasswordField = (field, label, placeholder) => (
        <div className="settings-field" key={field}>
            <label htmlFor={field}>{label}</label>

            <div className="settings-password-input">
                <input
                    id={field}
                    name={field}
                    type={passwordVisibility[field] ? "text" : "password"}
                    value={passwordData[field]}
                    onChange={handlePasswordInputChange}
                    placeholder={placeholder}
                    autoComplete={
                        field === "currentPassword"
                            ? "current-password"
                            : "new-password"
                    }
                    maxLength={72}
                    required
                    disabled={changingPassword}
                />

                <button
                    type="button"
                    className="settings-password-toggle"
                    onClick={() => togglePasswordVisibility(field)}
                    aria-label={
                        passwordVisibility[field]
                            ? t("settings.hidePassword")
                            : t("settings.showPassword")
                    }
                    title={
                        passwordVisibility[field]
                            ? t("settings.hidePassword")
                            : t("settings.showPassword")
                    }
                >
                    {passwordVisibility[field] ? (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                            <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.8 15.8 0 01-3.1 3.8" />
                            <path d="M6.2 6.2C3.6 7.9 2 12 2 12s4 7 10 7a9.8 9.8 0 004.1-.9" />
                        </svg>
                    ) : (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                            <circle cx="12" cy="12" r="3" />
                        </svg>
                    )}
                </button>
            </div>
        </div>
    );

    return (
        <div className="settings-page">
            <Header
                title={t("settings.title")}
                subtitle={t("settings.subtitle")}
                user={user}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={onToggleSidebar}
                onNavigate={onNavigate}
                onLogout={onLogout}
            />

            <div className="settings-content">
                {loading ? (
                    <p>{t("settings.loading")}</p>
                ) : (
                    <>
                        <section className="settings-section">
                            <div className="settings-section-header">
                                <h2>{t("settings.appearance")}</h2>
                                <p>{t("settings.appearanceDescription")}</p>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="theme">
                                    {t("settings.theme")}
                                </label>

                                <CustomSelect
                                    id="theme"
                                    name="theme"
                                    value={theme}
                                    onChange={handleChange}
                                >
                                    <option value="light">
                                        {t("settings.light")}
                                    </option>
                                    <option value="dark">
                                        {t("settings.dark")}
                                    </option>
                                </CustomSelect>
                            </div>

                            <div className="settings-field">
                                <label>{t("settings.colorPalette")}</label>
                                <p className="settings-field-hint">
                                    {t("settings.colorPaletteHint")}
                                </p>
                                <div className="settings-palette-grid">
                                    {[
                                        {
                                            id: "violet",
                                            name: t("settings.paletteViolet"),
                                            swatches: ["#4f46e5", "#0b0f19", "#818cf8"],
                                        },
                                        {
                                            id: "ocean",
                                            name: t("settings.paletteOcean"),
                                            swatches: ["#2563eb", "#0b1220", "#38bdf8"],
                                        },
                                        {
                                            id: "emerald",
                                            name: t("settings.paletteEmerald"),
                                            swatches: ["#0d9488", "#090f0e", "#2dd4bf"],
                                        },
                                        {
                                            id: "gold",
                                            name: t("settings.paletteGold"),
                                            swatches: ["#d4af37", "#090e1a", "#f5d77f"],
                                        },
                                        {
                                            id: "minimal",
                                            name: t("settings.paletteMinimal"),
                                            swatches: ["#18181b", "#09090b", "#fafafa"],
                                        },
                                    ].map((item) => {
                                        const isActive = palette === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`settings-palette-card ${
                                                    isActive ? "active" : ""
                                                }`}
                                                onClick={() => {
                                                    setPalette(item.id);
                                                    persistSettings({
                                                        ...formData,
                                                        theme,
                                                        palette: item.id,
                                                    });
                                                }}
                                                aria-pressed={isActive}
                                            >
                                                <span
                                                    className="settings-palette-swatches"
                                                    aria-hidden="true"
                                                >
                                                    {item.swatches.map((hex, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="settings-palette-dot"
                                                            style={{ backgroundColor: hex }}
                                                        />
                                                    ))}
                                                </span>
                                                <span className="settings-palette-name">
                                                    {item.name}
                                                </span>
                                                {isActive && (
                                                    <span
                                                        className="settings-palette-check"
                                                        aria-hidden="true"
                                                    >
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>

                        <section className="settings-section">
                            <div className="settings-section-header">
                                <h2>{t("settings.financialPreferences")}</h2>
                                <p>
                                    {t("settings.financialPreferencesDescription")}
                                </p>
                            </div>

                            <div className="settings-field">
                                <label>{t("settings.activeCurrencies")}</label>
                                <p className="settings-field-hint">
                                    {t("settings.activeCurrenciesHint")}
                                </p>
                                <div className="settings-currency-toggles">
                                    {visibleCurrencyChips.map((code) => {
                                        const active = (
                                            formData.enabledCurrencies || ["VND"]
                                        ).includes(code);
                                        const isLastActive =
                                            active &&
                                            (formData.enabledCurrencies || ["VND"])
                                                .length <= 1;
                                        return (
                                            <button
                                                key={code}
                                                type="button"
                                                className={`settings-currency-chip ${
                                                    active ? "active" : ""
                                                }`}
                                                onClick={() =>
                                                    handleToggleEnabledCurrency(
                                                        code
                                                    )
                                                }
                                                disabled={isLastActive}
                                                aria-pressed={active}
                                                title={getCurrencyName(code, language)}
                                            >
                                                <span>{getCurrencyLabel(code)}</span>
                                                <span className="settings-currency-status">
                                                    {active ? "✓" : "+"}
                                                </span>
                                            </button>
                                        );
                                    })}

                                    <div
                                        className="settings-currency-more-wrapper"
                                        ref={currencyPickerRef}
                                    >
                                        <button
                                            type="button"
                                            className={`settings-currency-chip settings-currency-more-btn ${
                                                currencyPickerOpen ? "open" : ""
                                            }`}
                                            onClick={() =>
                                                setCurrencyPickerOpen(
                                                    (prev) => !prev
                                                )
                                            }
                                            aria-expanded={currencyPickerOpen}
                                            aria-haspopup="listbox"
                                        >
                                            <Plus size={14} aria-hidden="true" />
                                            <span>
                                                {t(
                                                    "settings.moreCurrencies",
                                                    "More"
                                                )}
                                            </span>
                                            <ChevronDown
                                                size={14}
                                                className={`settings-currency-more-chevron ${
                                                    currencyPickerOpen
                                                        ? "rotated"
                                                        : ""
                                                }`}
                                                aria-hidden="true"
                                            />
                                        </button>

                                        {currencyPickerOpen && (
                                            <div
                                                className="settings-currency-picker-menu"
                                                role="listbox"
                                                aria-label={t(
                                                    "settings.moreCurrencies",
                                                    "More currencies"
                                                )}
                                            >
                                                <div className="settings-currency-search-box">
                                                    <Search
                                                        size={14}
                                                        aria-hidden="true"
                                                    />
                                                    <input
                                                        ref={
                                                            currencySearchInputRef
                                                        }
                                                        type="text"
                                                        value={currencySearch}
                                                        onChange={(e) =>
                                                            setCurrencySearch(
                                                                e.target.value
                                                            )
                                                        }
                                                        placeholder={t(
                                                            "settings.searchCurrencyPlaceholder",
                                                            "Search currency (e.g. LAK, EUR, JPY)..."
                                                        )}
                                                    />
                                                    {currencySearch && (
                                                        <button
                                                            type="button"
                                                            className="settings-currency-search-clear"
                                                            onClick={() =>
                                                                setCurrencySearch(
                                                                    ""
                                                                )
                                                            }
                                                            aria-label={t(
                                                                "settings.clearSearch",
                                                                "Clear search"
                                                            )}
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="settings-currency-picker-list">
                                                    {extraCurrencyOptions.length ===
                                                    0 ? (
                                                        <div className="settings-currency-picker-empty">
                                                            {t(
                                                                "settings.noCurrencyFound",
                                                                "No matching currency"
                                                            )}
                                                        </div>
                                                    ) : (
                                                        extraCurrencyOptions.map(
                                                            (item) => {
                                                                const isSelected = (
                                                                    formData.enabledCurrencies ||
                                                                    ["VND"]
                                                                ).includes(
                                                                    item.code
                                                                );
                                                                return (
                                                                    <button
                                                                        key={
                                                                            item.code
                                                                        }
                                                                        type="button"
                                                                        role="option"
                                                                        aria-selected={
                                                                            isSelected
                                                                        }
                                                                        className={`settings-currency-picker-item ${
                                                                            isSelected
                                                                                ? "selected"
                                                                                : ""
                                                                        }`}
                                                                        onClick={() =>
                                                                            handleToggleEnabledCurrency(
                                                                                item.code
                                                                            )
                                                                        }
                                                                    >
                                                                        <span className="settings-currency-picker-code">
                                                                            {
                                                                                item.code
                                                                            }
                                                                        </span>
                                                                        <span className="settings-currency-picker-name">
                                                                            {getCurrencyName(
                                                                                item.code,
                                                                                language
                                                                            )}
                                                                        </span>
                                                                        <span className="settings-currency-picker-symbol">
                                                                            {
                                                                                item.symbol
                                                                            }
                                                                        </span>
                                                                        <span className="settings-currency-picker-check">
                                                                            {isSelected ? (
                                                                                <Check
                                                                                    size={
                                                                                        14
                                                                                    }
                                                                                />
                                                                            ) : (
                                                                                <Plus
                                                                                    size={
                                                                                        14
                                                                                    }
                                                                                />
                                                                            )}
                                                                        </span>
                                                                    </button>
                                                                );
                                                            }
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="currency">
                                    {t("settings.currency")}
                                </label>

                                <CustomSelect
                                    id="currency"
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
                                >
                                    {(formData.enabledCurrencies || ["VND"]).map(
                                        (code) => (
                                            <option key={code} value={code}>
                                                {code}
                                            </option>
                                        )
                                    )}
                                </CustomSelect>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="numberFormat">
                                    {t("settings.numberFormat")}
                                </label>

                                <CustomSelect
                                    id="numberFormat"
                                    name="numberFormat"
                                    value={formData.numberFormat}
                                    onChange={handleChange}
                                >
                                    <option value="vi-VN">
                                        {t("settings.vietnameseFormat")}
                                    </option>
                                    <option value="en-US">
                                        {t("settings.usFormat")}
                                    </option>
                                </CustomSelect>
                            </div>

                            <div className="settings-rates-box">
                                <div className="settings-rates-header">
                                    <div>
                                        <strong>{t("settings.liveExchangeRates")}</strong>
                                        <span className="settings-rates-meta">
                                            {ratesSource || "ExchangeRate-API"}
                                            {ratesUpdatedAt
                                                ? ` • ${new Date(ratesUpdatedAt).toLocaleString(
                                                      language === "vi"
                                                          ? "vi-VN"
                                                          : language === "th"
                                                            ? "th-TH"
                                                            : "en-US"
                                                  )}`
                                                : ""}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="settings-rates-refresh"
                                        onClick={refreshRates}
                                        disabled={ratesLoading}
                                    >
                                        <RefreshCw
                                            size={14}
                                            className={ratesLoading ? "spin" : ""}
                                        />
                                        {t("settings.refreshRates")}
                                    </button>
                                </div>
                                <div className="settings-rates-grid">
                                    {rateDisplayCurrencies.map((code) => {
                                        const perVnd =
                                            rates[code] ||
                                            FALLBACK_RATES[code] ||
                                            1;
                                        const vndPerUnit = 1 / perVnd;
                                        const multiplier =
                                            vndPerUnit < 5 ? 1000 : 1;
                                        const displayVnd = Math.round(
                                            vndPerUnit * multiplier
                                        );
                                        return (
                                            <div
                                                key={code}
                                                className="settings-rate-pill"
                                            >
                                                <span>
                                                    {multiplier.toLocaleString(
                                                        formData.numberFormat
                                                    )}{" "}
                                                    {code}
                                                </span>
                                                <strong>
                                                    ≈{" "}
                                                    {displayVnd.toLocaleString(
                                                        formData.numberFormat
                                                    )}{" "}
                                                    VND
                                                </strong>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>

                        <section className="settings-section">
                            <div className="settings-section-header">
                                <h2>{t("settings.languagePreferences")}</h2>
                                <p>
                                    {t("settings.languagePreferencesDescription")}
                                </p>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="language">
                                    {t("settings.displayLanguage")}
                                </label>

                                <CustomSelect
                                    id="language"
                                    value={language}
                                    onChange={handleLanguageChange}
                                >
                                    {supportedLanguages.map((item) => (
                                        <option
                                            key={item.code}
                                            value={item.code}
                                        >
                                            {item.nativeName}
                                        </option>
                                    ))}
                                </CustomSelect>
                            </div>
                        </section>
                        <section className="settings-section">
                            <div className="settings-section-header">
                                <h2>
                                    {isOAuthOnlyUser
                                        ? t("settings.setPassword", "Set Password")
                                        : t("settings.changePassword")}
                                </h2>
                                <p>
                                    {isOAuthOnlyUser
                                        ? t(
                                              "settings.setPasswordGoogleDescription",
                                              "You signed in with Google. Set a password if you also want to sign in with your email."
                                          )
                                        : t("settings.changePasswordDescription")}
                                </p>
                            </div>

                            {!showPasswordForm ? (
                                <button
                                    type="button"
                                    className="settings-save-button"
                                    onClick={() => {
                                        setShowPasswordForm(true);
                                        setPasswordError("");
                                        setPasswordSuccess("");
                                    }}
                                >
                                    {isOAuthOnlyUser
                                        ? t("settings.setPasswordButton", "Set Password")
                                        : t("settings.changePasswordButton")}
                                </button>
                            ) : (
                                <form onSubmit={handleChangePassword}>
                                    {!isOAuthOnlyUser &&
                                        renderPasswordField(
                                            "currentPassword",
                                            t("settings.currentPassword"),
                                            t("settings.currentPasswordPlaceholder")
                                        )}

                                    {renderPasswordField(
                                        "newPassword",
                                        t("settings.newPassword"),
                                        t("settings.newPasswordPlaceholder")
                                    )}

                                    {renderPasswordField(
                                        "confirmPassword",
                                        t("settings.confirmNewPassword"),
                                        t("settings.confirmNewPasswordPlaceholder")
                                    )}

                                    {passwordError && (
                                        <div className="settings-message error" role="alert">
                                            {passwordError}
                                        </div>
                                    )}

                                    {passwordSuccess && (
                                        <div className="settings-message success" role="status">
                                            {passwordSuccess}
                                        </div>
                                    )}

                                    <div className="settings-password-actions">
                                        <button
                                            type="submit"
                                            className="settings-save-button"
                                            disabled={changingPassword}
                                        >
                                            {changingPassword
                                                ? t("settings.changingPassword")
                                                : isOAuthOnlyUser
                                                    ? t("settings.setPasswordButton", "Set Password")
                                                    : t("settings.changePasswordButton")}
                                        </button>

                                        <button
                                            type="button"
                                            className="settings-password-cancel"
                                            disabled={changingPassword}
                                            onClick={() => {
                                                setShowPasswordForm(false);
                                                setPasswordData({
                                                    currentPassword: "",
                                                    newPassword: "",
                                                    confirmPassword: "",
                                                });
                                                setPasswordError("");
                                                setPasswordSuccess("");
                                                setPasswordVisibility({
                                                    currentPassword: false,
                                                    newPassword: false,
                                                    confirmPassword: false,
                                                });
                                            }}
                                        >
                                            {t("common.cancel")}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>

                        {saving && (
                            <div className="settings-message">
                                {t("settings.saving")}
                            </div>
                        )}

                        {error && (
                            <div className="settings-message error">
                                {error}
                            </div>
                        )}

                        {!saving && success && (
                            <div className="settings-message success">
                                {success}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Settings;
