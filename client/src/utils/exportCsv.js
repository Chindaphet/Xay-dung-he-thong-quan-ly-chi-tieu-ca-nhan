// Export transactions to a UTF-8 BOM CSV file (Excel-compatible for Thai/Vietnamese)

const escapeCsvCell = (value, preventFormula = false) => {
    let text = value === null || value === undefined ? "" : String(value);
    if (preventFormula && /^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
    }
    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
};

export const exportTransactionsToCsv = ({
    transactions = [],
    categories = [],
    paymentMethods = [],
    filenamePrefix = "devo-transactions",
}) => {
    if (!transactions.length) return;

    const categoryMap = new Map(
        categories.map((c) => [c.category_id, c.name])
    );
    const paymentMethodMap = new Map(
        paymentMethods.map((m) => [m.payment_method_id, m.name])
    );

    const headers = [
        "Date",
        "Description",
        "Category",
        "Payment Method",
        "Type",
        "Amount",
        "Currency",
        "Base Amount (VND)",
    ];

    const rows = transactions.map((tx) => {
        const dateStr = String(tx.transaction_date || "").slice(0, 10);
        const categoryName =
            categoryMap.get(tx.category_id) || tx.category_name || "";
        const paymentName =
            paymentMethodMap.get(tx.payment_method_id) ||
            tx.payment_method_name ||
            "";
        const origCurrency = tx.original_currency || "VND";
        const origAmount = Number(tx.original_amount ?? tx.amount) || 0;
        const baseAmount = Number(tx.amount) || 0;

        return [
            escapeCsvCell(dateStr),
            escapeCsvCell(tx.description || "", true),
            escapeCsvCell(categoryName, true),
            escapeCsvCell(paymentName, true),
            escapeCsvCell(tx.type || ""),
            escapeCsvCell(origAmount),
            escapeCsvCell(origCurrency),
            escapeCsvCell(baseAmount),
        ].join(",");
    });

    // UTF-8 BOM ensures Excel renders Thai/Vietnamese characters properly
    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filenamePrefix}-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
