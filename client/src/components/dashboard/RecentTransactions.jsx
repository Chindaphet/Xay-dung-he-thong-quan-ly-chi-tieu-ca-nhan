
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";
import {
    formatCategoryLabel,
    formatPaymentMethodLabel,
} from "../../utils/entityLabels";

const DATE_LOCALE_MAP = { vi: "vi-VN", th: "th-TH", en: "en-US" };

const formatDate = (date, language) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat(
        DATE_LOCALE_MAP[language] || "en-US",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "UTC",
        }
    ).format(new Date(`${date}T00:00:00Z`));
};

function RecentTransactions({ data = [] }) {
    const { t, language } = useLanguage();
    const { formatWithConversion } = useCurrency();
    return (
        <section className="recent-transactions-card">
            <div className="recent-transactions-header">
                <div>
                    <h3>{t("recentTransactions.title")}</h3>
                    <p>{t("recentTransactions.subtitle")}</p>
                </div>
                <span className="transaction-count">
                    {data.length} {t("recentTransactions.records")}
                </span>
            </div>
            <div className="transactions-table-wrapper">
                <table className="transactions-table">
                    <thead>
                        <tr>
                            <th>{t("recentTransactions.description")}</th>
                            <th>{t("recentTransactions.category")}</th>
                            <th>{t("recentTransactions.date")}</th>
                            <th>{t("recentTransactions.type")}</th>
                            <th className="amount-column">{t("recentTransactions.amount")}</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.length > 0 ? (
                            data.map((transaction) => {
                                const isIncome =
                                    transaction.type === "income";
                                return (
                                    <tr key={transaction.transactions_id}>
                                        <td data-label={t("recentTransactions.description")}>
                                            <div className="transaction-description">
                                                <strong>{transaction.description || t("recentTransactions.untitled")}</strong>
                                                <span>
                                                    {formatPaymentMethodLabel(
                                                        transaction.payment_method_name,
                                                        transaction.payment_method_type,
                                                        transaction.payment_method_icon,
                                                        t,
                                                        t("recentTransactions.noPaymentMethod")
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td data-label={t("recentTransactions.category")}>
                                            {formatCategoryLabel(
                                                transaction.category_name,
                                                transaction.category_icon,
                                                t("recentTransactions.uncategorized")
                                            )}
                                        </td>
                                        <td data-label={t("recentTransactions.date")}>
                                            {formatDate(transaction.transaction_date,language)}
                                        </td>

                                        <td data-label={t("recentTransactions.type")}>
                                            <span
                                                className={`transaction-type ${
                                                    isIncome
                                                        ? "type-income"
                                                        : "type-expense"
                                                }`}>
                                                {isIncome
                                                    ? t("recentTransactions.income")
                                                    : t("recentTransactions.expense")}
                                            </span>
                                        </td>

                                        <td
                                            data-label={t("recentTransactions.amount")}
                                            className={`amount-column ${
                                                isIncome
                                                    ? "amount-income"
                                                    : "amount-expense"
                                                
                                            }`}>
                                            {isIncome ? "+" : "-"}
                                            {formatWithConversion(
                                                transaction.original_amount ?? transaction.amount,
                                                transaction.original_currency || "VND",
                                                transaction.amount
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="5"
                                    className="table-empty">
                                    {t("recentTransactions.empty")}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
export default RecentTransactions;