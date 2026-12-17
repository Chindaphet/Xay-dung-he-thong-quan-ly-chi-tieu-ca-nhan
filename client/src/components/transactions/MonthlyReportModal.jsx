import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";
import { formatCategoryLabel } from "../../utils/entityLabels";

function MonthlyReportModal({
    isOpen,
    onClose,
    transactions = [],
    categories = [],
    startDate = "",
    endDate = "",
}) {
    const { t, language } = useLanguage();
    const { formatCurrency, formatWithConversion } = useCurrency();

    useEffect(() => {
        if (!isOpen) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

    const categoryMap = useMemo(
        () =>
            new Map(
                categories.map((c) => [
                    c.category_id,
                    formatCategoryLabel(c.name, c.icon),
                ])
            ),
        [categories]
    );

    const summary = useMemo(() => {
        let income = 0;
        let expenses = 0;
        const byCategory = new Map();
        const byCurrency = new Map();

        for (const tx of transactions) {
            const baseAmt = Number(tx.amount) || 0;
            const origAmt = Number(tx.original_amount ?? tx.amount) || 0;
            const code = tx.original_currency || "VND";

            if (!byCurrency.has(code)) {
                byCurrency.set(code, { currency: code, income: 0, expenses: 0 });
            }
            const cur = byCurrency.get(code);

            if (tx.type === "income") {
                income += baseAmt;
                cur.income += origAmt;
            } else {
                expenses += baseAmt;
                cur.expenses += origAmt;
                const catName =
                    categoryMap.get(tx.category_id) ||
                    tx.category_name ||
                    t("transactions.unknown");
                byCategory.set(catName, (byCategory.get(catName) || 0) + baseAmt);
            }
        }

        const categoryRows = Array.from(byCategory.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([name, total]) => ({
                name,
                total,
                pct: expenses > 0 ? (total / expenses) * 100 : 0,
            }));

        return {
            income,
            expenses,
            net: income - expenses,
            categoryRows,
            currencyRows: Array.from(byCurrency.values()),
        };
    }, [transactions, categoryMap, t]);

    if (!isOpen) return null;

    const locale =
        language === "th" ? "th-TH" : language === "vi" ? "vi-VN" : "en-US";
    const generatedAt = new Date().toLocaleDateString(locale, {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });

    const periodText =
        startDate || endDate
            ? `${startDate || "..."} — ${endDate || "..."}`
            : t("transactions.quickAll");

    return createPortal(
        <div
            className="report-modal-overlay"
            onClick={onClose}
            role="presentation"
        >
            <div
                className="monthly-report-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="monthly-report-title"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="report-modal-toolbar no-print">
                    <h3 id="monthly-report-title">
                        {t("transactions.reportTitle")}
                    </h3>
                    <div className="report-modal-toolbar-actions">
                        <button
                            type="button"
                            className="save-transaction-button report-print-button"
                            onClick={() => window.print()}
                        >
                            <Printer size={15} />
                            {t("transactions.printPdf")}
                        </button>
                        <button
                            type="button"
                            className="icon-button"
                            onClick={onClose}
                            aria-label={t("transactions.cancel")}
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="report-sheet">
                    <header className="report-sheet-header">
                        <div>
                            <h2>Devo — {t("transactions.reportTitle")}</h2>
                            <p>
                                {t("transactions.reportPeriod")}: {periodText}
                            </p>
                        </div>
                        <span className="report-generated-at">
                            {t("transactions.reportGenerated")}: {generatedAt}
                        </span>
                    </header>

                    <section className="report-kpi-grid">
                        <div className="report-kpi-box">
                            <span>{t("dashboard.totalIncome")}</span>
                            <strong className="cb-income">
                                {formatCurrency(summary.income)}
                            </strong>
                        </div>
                        <div className="report-kpi-box">
                            <span>{t("dashboard.totalExpenses")}</span>
                            <strong className="cb-expense">
                                {formatCurrency(summary.expenses)}
                            </strong>
                        </div>
                        <div className="report-kpi-box">
                            <span>{t("summary.netBalance")}</span>
                            <strong
                                className={
                                    summary.net >= 0 ? "cb-income" : "cb-expense"
                                }
                            >
                                {formatCurrency(summary.net)}
                            </strong>
                        </div>
                    </section>

                    {summary.currencyRows.length > 1 && (
                        <section className="report-section">
                            <h4>{t("currencyBreakdown.title")}</h4>
                            <div className="report-currency-grid">
                                {summary.currencyRows.map((row) => (
                                    <div
                                        key={row.currency}
                                        className="report-currency-pill"
                                    >
                                        <strong>{row.currency}</strong>
                                        <span className="cb-income">
                                            +{formatWithConversion(row.income, row.currency)}
                                        </span>
                                        <span className="cb-expense">
                                            -{formatWithConversion(row.expenses, row.currency)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {summary.categoryRows.length > 0 && (
                        <section className="report-section">
                            <h4>{t("dashboard.expenseByCategoryTitle")}</h4>
                            <table className="report-table">
                                <thead>
                                    <tr>
                                        <th>{t("transactions.category")}</th>
                                        <th className="num">
                                            {t("transactions.amount")}
                                        </th>
                                        <th className="num">%</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary.categoryRows.map((row) => (
                                        <tr key={row.name}>
                                            <td>{row.name}</td>
                                            <td className="num">
                                                {formatCurrency(row.total)}
                                            </td>
                                            <td className="num">
                                                {row.pct.toFixed(1)}%
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    )}

                    <section className="report-section">
                        <h4>
                            {t("transactions.allTransactions")} ({transactions.length})
                        </h4>
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>{t("transactions.date")}</th>
                                    <th>{t("transactions.description")}</th>
                                    <th>{t("transactions.category")}</th>
                                    <th>{t("transactions.transactionType")}</th>
                                    <th className="num">
                                        {t("transactions.amount")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx) => (
                                    <tr key={tx.transactions_id}>
                                        <td>
                                            {String(tx.transaction_date || "").slice(
                                                0,
                                                10
                                            )}
                                        </td>
                                        <td>{tx.description || "-"}</td>
                                        <td>
                                            {categoryMap.get(tx.category_id) ||
                                                tx.category_name ||
                                                "-"}
                                        </td>
                                        <td>
                                            {tx.type === "income"
                                                ? t("transactions.income")
                                                : t("transactions.expense")}
                                        </td>
                                        <td className="num">
                                            {formatWithConversion(
                                                tx.original_amount ?? tx.amount,
                                                tx.original_currency || "VND",
                                                tx.amount
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default MonthlyReportModal;
