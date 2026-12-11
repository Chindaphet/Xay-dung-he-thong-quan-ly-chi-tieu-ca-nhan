import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";

const CURRENCY_LABELS = {
    VND: "VND (₫)",
    USD: "USD ($)",
    THB: "THB (฿)",
};

function CurrencyBreakdown({ breakdown = [] }) {
    const { t } = useLanguage();
    const { enabledCurrencies, formatExactCurrency } = useCurrency();

    // Hide breakdown if the user only uses a single currency and has no multi-currency records
    const activeCodes = new Set([
        ...enabledCurrencies,
        ...breakdown.map((item) => item.currency),
    ]);
    if (activeCodes.size <= 1) {
        return null;
    }

    const byCode = new Map(breakdown.map((item) => [item.currency, item]));
    const rows = Array.from(activeCodes).map((code) => {
        return (
            byCode.get(code) || {
                currency: code,
                total_income: 0,
                total_expenses: 0,
                net_balance: 0,
                count: 0,
            }
        );
    });

    return (
        <section className="currency-breakdown-card">
            <div className="currency-breakdown-header">
                <div>
                    <h3>{t("currencyBreakdown.title")}</h3>
                    <p>{t("currencyBreakdown.subtitle")}</p>
                </div>
            </div>

            <div className="currency-breakdown-grid">
                {rows.map((item) => (
                    <article
                        key={item.currency}
                        className="currency-breakdown-item"
                    >
                        <div className="currency-breakdown-item-head">
                            <span className="currency-breakdown-badge">
                                {CURRENCY_LABELS[item.currency] || item.currency}
                            </span>
                            <span className="currency-breakdown-count">
                                {item.count} {t("recentTransactions.records")}
                            </span>
                        </div>

                        <div className="currency-breakdown-metrics">
                            <div className="currency-breakdown-row">
                                <span>{t("dashboard.totalIncome")}</span>
                                <strong className="cb-income">
                                    +
                                    {formatExactCurrency(
                                        item.total_income,
                                        item.currency
                                    )}
                                </strong>
                            </div>
                            <div className="currency-breakdown-row">
                                <span>{t("dashboard.totalExpenses")}</span>
                                <strong className="cb-expense">
                                    -
                                    {formatExactCurrency(
                                        item.total_expenses,
                                        item.currency
                                    )}
                                </strong>
                            </div>
                            <div className="currency-breakdown-row cb-net-row">
                                <span>{t("summary.netBalance")}</span>
                                <strong
                                    className={
                                        item.net_balance >= 0
                                            ? "cb-income"
                                            : "cb-expense"
                                    }
                                >
                                    {formatExactCurrency(
                                        item.net_balance,
                                        item.currency
                                    )}
                                </strong>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default CurrencyBreakdown;
