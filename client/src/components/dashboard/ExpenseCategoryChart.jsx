
import { useState } from "react";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
} from "chart.js";

import { Doughnut } from "react-chartjs-2";
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";
import { useTheme } from "../../contexts/ThemeContext";
import {
    formatCategoryLabel,
    getPaymentTypeLabel,
} from "../../utils/entityLabels";

ChartJS.register(ArcElement, Tooltip);

const PALETTE_CHART_COLORS = {
    violet: ["#6366F1", "#818CF8", "#38BDF8", "#10B981", "#F59E0B", "#F43F5E", "#A78BFA", "#64748B"],
    ocean: ["#3B82F6", "#38BDF8", "#0EA5E9", "#10B981", "#F59E0B", "#F43F5E", "#6366F1", "#64748B"],
    emerald: ["#14B8A6", "#2DD4BF", "#10B981", "#3B82F6", "#F59E0B", "#F43F5E", "#84CC16", "#64748B"],
    gold: ["#D4AF37", "#F5D77F", "#B89124", "#38BDF8", "#10B981", "#F43F5E", "#94A3B8", "#64748B"],
    minimal: ["#E4E4E7", "#38BDF8", "#34D399", "#FBBF24", "#FB7185", "#A78BFA", "#A1A1AA", "#52525B"],
};

const DEFAULT_PURPLE_SET = new Set(["#8b5cf6", "#7652d5", "#7c3aed"]);

const resolveSliceColor = (rawColor, index, palette, colors) => {
    if (!rawColor) return colors[index % colors.length];
    if (palette !== "violet" && DEFAULT_PURPLE_SET.has(String(rawColor).toLowerCase())) {
        return colors[index % colors.length];
    }
    return rawColor;
};

function ExpenseCategoryChart({
    data = [],
    incomeData = [],
    paymentData = [],
    incomePaymentData = [],
}) {
    const { t } = useLanguage();
    const { currency, formatCurrency, formatExactCurrency, formatNumber } = useCurrency();

    const formatBreakdownSuffix = (currencyTotals) => {
        if (!currencyTotals || typeof currencyTotals !== "object") return "";
        const entries = Object.entries(currencyTotals).filter(
            ([, val]) => Number(val) > 0
        );
        const hasForeign = entries.some(([code]) => code !== currency);
        if (!hasForeign) return "";
        return ` (${entries
            .map(([code, val]) => formatExactCurrency(val, code))
            .join(" + ")})`;
    };
    const { theme, palette } = useTheme();
    const [txType, setTxType] = useState("expense");
    const [groupBy, setGroupBy] = useState("category");
    const chartColors = PALETTE_CHART_COLORS[palette] || PALETTE_CHART_COLORS.violet;
    const darkSurfaceMap = {
        violet: "#131926",
        ocean: "#121b2d",
        emerald: "#111a18",
        gold: "#11192b",
        minimal: "#121215",
    };

    const isPaymentMode = groupBy === "paymentMethod";
    const isIncomeMode = txType === "income";
    const sourcePaymentData = isIncomeMode ? incomePaymentData : paymentData;
    const sourceCategoryData = isIncomeMode ? incomeData : data;

    const activeItems = isPaymentMode
        ? sourcePaymentData.map((item, index) => ({
              id: item.payment_method_id || index,
              name: formatCategoryLabel(
                  item.payment_method_name,
                  item.payment_method_icon,
                  t("recentTransactions.noPaymentMethod")
              ),
              typeLabel: getPaymentTypeLabel(item.payment_method_type, t) || null,
              color:
                  item.payment_method_color ||
                  chartColors[index % chartColors.length],
              total_amount: Number(item.total_amount || 0),
              currency_totals: item.currency_totals || null,
          }))
        : sourceCategoryData.map((item, index) => ({
              id: item.category_id || index,
              name: formatCategoryLabel(
                  item.category_name,
                  item.category_icon
              ),
              typeLabel: null,
              color: resolveSliceColor(
                  item.category_color,
                  index,
                  palette,
                  chartColors
              ),
              total_amount: Number(item.total_amount || 0),
              currency_totals: item.currency_totals || null,
          }));

    const totalExpenses = activeItems.reduce(
        (sum, item) => sum + item.total_amount,
        0
    );
    const chartData = {
        labels: activeItems.map((item) => item.name),
        datasets: [
            {
                data: activeItems.map((item) => item.total_amount),
                backgroundColor: activeItems.map((item) => item.color),
                borderWidth: activeItems.length > 1 ? 3 : 0,
                borderColor:
                    theme === "dark"
                        ? darkSurfaceMap[palette] || "#1d1a29"
                        : "#ffffff",
                hoverOffset: 8,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: theme === "dark" ? "#0f172a" : "#111827",
                titleColor: "#f8fafc",
                bodyColor: "#e2e8f0",
                borderColor: "rgba(148, 163, 184, 0.28)",
                borderWidth: 1,
                padding: 10,
                cornerRadius: 8,
                callbacks: {
                    label: (context) => {
                        const value = context.parsed;
                        const item = activeItems[context.dataIndex];
                        const suffix = formatBreakdownSuffix(item?.currency_totals);

                        const percentage = totalExpenses > 0
                            ? ((value / totalExpenses) * 100).toFixed(1)
                            : "0.0";

                        return `${context.label}: ${formatCurrency(value)}${suffix} (${percentage}%)`;
                    },
                },
            },
        },
    };

    return (
        <section className="chart-card category-chart-card">
            <div className="chart-card-header">
                <div>
                    <h3>
                        {isIncomeMode
                            ? isPaymentMode
                                ? t("dashboard.incomeByPaymentMethodTitle")
                                : t("dashboard.incomeByCategoryTitle")
                            : isPaymentMode
                              ? t("dashboard.expenseByPaymentMethodTitle")
                              : t("dashboard.expenseByCategoryTitle")}
                    </h3>
                    <p>
                        {isIncomeMode
                            ? isPaymentMode
                                ? t("dashboard.incomeByPaymentMethodDescription")
                                : t("dashboard.incomeByCategoryDescription")
                            : isPaymentMode
                              ? t("dashboard.expenseByPaymentMethodDescription")
                              : t("dashboard.expenseByCategoryDescription")}
                    </p>
                </div>

                <div className="chart-toggle-group">
                    <div className="chart-period-controls">
                        <button
                            type="button"
                            className={!isIncomeMode ? "active" : ""}
                            onClick={() => setTxType("expense")}
                        >
                            {t("dashboard.expenses")}
                        </button>
                        <button
                            type="button"
                            className={isIncomeMode ? "active" : ""}
                            onClick={() => setTxType("income")}
                        >
                            {t("dashboard.income")}
                        </button>
                    </div>

                    <div className="chart-period-controls">
                        <button
                            type="button"
                            className={!isPaymentMode ? "active" : ""}
                            onClick={() => setGroupBy("category")}
                        >
                            {t("dashboard.byCategory")}
                        </button>
                        <button
                            type="button"
                            className={isPaymentMode ? "active" : ""}
                            onClick={() => setGroupBy("paymentMethod")}
                        >
                            {t("dashboard.byPaymentMethod")}
                        </button>
                    </div>
                </div>
            </div>

            {activeItems.length > 0 ? (
                <div className="category-chart-content">

                    {/* Doughnut Chart */}
                    <div className="doughnut-chart-container">
                        <Doughnut
                            data={chartData}
                            options={options}/>
                            <div className="doughnut-center">
                            <span>
                                {isIncomeMode
                                    ? t("dashboard.totalIncomeLabel")
                                    : t("dashboard.totalExpensesLabel")}
                            </span>
                            <strong>
                                {formatNumber(totalExpenses)}
                            </strong>

                            <small>{currency}</small>
                        </div>
                    </div>

                    {/* Details */}
                    <div className="category-chart-details">
                        {activeItems.map((item) => {
                            const amount = item.total_amount;
                            const percentage = totalExpenses > 0
                                ? (amount / totalExpenses) * 100
                                : 0;

                            return (
                                <div
                                    className="category-detail-item"
                                    key={item.id}>
                                    <div className="category-detail-info">
                                        <span
                                            className="category-detail-dot"
                                            style={{backgroundColor: item.color}}/>
                                        <span className="category-detail-name">{item.name}</span>
                                        {item.typeLabel && (
                                            <span className="category-detail-type-badge">
                                                {item.typeLabel}
                                            </span>
                                        )}
                                    </div>
                                    <div className="category-detail-values">
                                        <strong>
                                            {formatCurrency(amount)}
                                            {formatBreakdownSuffix(item.currency_totals)}
                                        </strong>
                                        <span>{percentage.toFixed(1)}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="chart-empty">
                    {isIncomeMode
                        ? t("dashboard.noIncomeData")
                        : t("dashboard.noExpenseData")}
                </div>
            )}
            <p className="category-chart-note">
                {isIncomeMode
                    ? isPaymentMode
                        ? t("dashboard.incomePaymentDistributionNote")
                        : t("dashboard.incomeDistributionNote")
                    : isPaymentMode
                      ? t("dashboard.expensePaymentDistributionNote")
                      : t("dashboard.expenseDistributionNote")}
            </p>
        </section>
    );
}

export default ExpenseCategoryChart;
