export const PAYMENT_TYPE_KEYS = {
    cash: "paymentMethods.cash",
    bank_transfer: "paymentMethods.bankTransfer",
    credit_card: "paymentMethods.creditCard",
    debit_card: "paymentMethods.debitCard",
    e_wallet: "paymentMethods.eWallet",
    other: "paymentMethods.other",
};

const isDisplayableIcon = (icon) => {
    const trimmed = String(icon || "").trim();
    return Boolean(trimmed && trimmed.toLowerCase() !== "tag");
};

export const formatCategoryLabel = (name, icon, fallback = "") => {
    const label = name || fallback;
    if (!label) return "";
    return isDisplayableIcon(icon) ? `${String(icon).trim()} ${label}` : label;
};

export const getPaymentTypeLabel = (type, t) => {
    if (!type || !PAYMENT_TYPE_KEYS[type]) return "";
    return t(PAYMENT_TYPE_KEYS[type]);
};

export const formatPaymentMethodLabel = (name, type, icon, t, fallback = "") => {
    const baseName = name || fallback;
    if (!baseName) return "";
    const withIcon = isDisplayableIcon(icon)
        ? `${String(icon).trim()} ${baseName}`
        : baseName;
    const typeLabel = name ? getPaymentTypeLabel(type, t) : "";
    return typeLabel ? `${withIcon} (${typeLabel})` : withIcon;
};
