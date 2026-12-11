
import {
    TrendingUp,
    TrendingDown,
    Wallet,
    Percent,
} from "lucide-react";
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";

function SummaryCards({ summary }) {
    const { t } = useLanguage();
    const { currency, formatCurrency } = useCurrency();

    const totalIncome = Number(summary?.total_income || 0);
    const totalExpenses = Number(summary?.total_expenses || 0);
    const netBalance = Number(summary?.net_balance || 0);

    // Calculate savings rate
    const savingsRate =
        totalIncome > 0
            ? (netBalance / totalIncome) * 100
            : 0;

    const cards = [
        {
            id: "income",
            title: t("dashboard.totalIncome"),
            amount: formatCurrency(totalIncome),
            icon: TrendingUp,
            className: "income",
            description: t("summary.totalMoneyReceived"),
            status: currency,
        },
        {
            id: "expenses",
            title: t("dashboard.totalExpenses"),
            amount: formatCurrency(totalExpenses),
            icon: TrendingDown,
            className: "expenses",
            description: t("summary.totalMoneySpent"),
            status: currency,
        },
        {
            id: "balance",
            title: t("summary.netBalance"),
            amount: formatCurrency(netBalance),
            amountTone:
                netBalance < 0
                    ? "amount-negative"
                    : netBalance > 0
                      ? "amount-positive"
                      : "",
            icon: Wallet,
            className: "balance",
            description: t("summary.incomeMinusExpenses"),
            status: currency,
        },
        {
            id: "savings",
            title: t("summary.savingsRate"),
            amount: `${savingsRate.toFixed(2)}%`,
            amountTone:
                savingsRate < 0
                    ? "amount-negative"
                    : savingsRate > 0
                      ? "amount-positive"
                      : "",
            icon: Percent,
            className: "savings",
            description: t("summary.incomeSaved"),
            status: null,
        },
    ];

    return (
        <section className="summary-grid">
            {cards.map((card) => (
                <article
                    className={`summary-card ${card.className}`}
                    key={card.id}
                >
                    <div className="summary-card-top">
                        <div className="summary-card-title">
                            <span>{card.title}</span>
                            <p>{card.description}</p>
                        </div>

                        <div className="summary-card-icon">
                            <card.icon size={24} strokeWidth={2} />
                        </div>
                    </div>

                    <div className={`summary-card-amount ${card.amountTone || ""}`}>
                        {card.amount}
                    </div>

                    <div className="summary-card-footer">
                        <span>{t("summary.selectedPeriod")}</span>

                        {card.status && (
                            <span className="summary-card-status">
                                {card.status}
                            </span>
                        )}
                    </div>
                </article>
            ))}
        </section>
    );
}

export default SummaryCards;
