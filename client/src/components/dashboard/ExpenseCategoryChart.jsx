
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
} from "chart.js";

import { Doughnut } from "react-chartjs-2";
import useLanguage from "../../hooks/useLanguage";
import useCurrency from "../../hooks/useCurrency";
import { useTheme } from "../../contexts/ThemeContext";

ChartJS.register(ArcElement, Tooltip);

const PALETTE_CHART_COLORS = {
    violet: ["#7652D5", "#A78BFA", "#C4B5FD", "#24A77A", "#F2A65A", "#E45D76", "#5B9BD5", "#8C7AA9"],
    ocean: ["#3B82F6", "#60A5FA", "#38BDF8", "#10B981", "#F59E0B", "#F43F5E", "#14B8A6", "#64748B"],
    emerald: ["#10B981", "#34D399", "#2DD4BF", "#3B82F6", "#F59E0B", "#F43F5E", "#84CC16", "#64748B"],
    gold: ["#D97706", "#F59E0B", "#FBBF24", "#10B981", "#3B82F6", "#F43F5E", "#FB923C", "#64748B"],
    minimal: ["#71717A", "#A1A1AA", "#D4D4D8", "#22C55E", "#EAB308", "#EF4444", "#38BDF8", "#52525B"],
};

const DEFAULT_PURPLE_SET = new Set(["#8b5cf6", "#7652d5", "#7c3aed"]);

const resolveSliceColor = (rawColor, index, palette, colors) => {
    if (!rawColor) return colors[index % colors.length];
    if (palette !== "violet" && DEFAULT_PURPLE_SET.has(String(rawColor).toLowerCase())) {
        return colors[index % colors.length];
    }
    return rawColor;
};

function ExpenseCategoryChart({ data = [] }) {
    const { t } = useLanguage();
    const { currency, formatCurrency, formatNumber } = useCurrency();
    const { theme, palette } = useTheme();
    const chartColors = PALETTE_CHART_COLORS[palette] || PALETTE_CHART_COLORS.violet;
    const darkSurfaceMap = {
        violet: "#1d1a29",
        ocean: "#192134",
        emerald: "#0f1d18",
        gold: "#151d30",
        minimal: "#141417",
    };

    const totalExpenses = data.reduce(
        (sum, item) => sum + Number(item.total_amount || 0),0);
    const chartData = { labels: data.map((item) => item.category_name),
        datasets: [
            {
                data: data.map((item) =>
                    Number(item.total_amount || 0)),
                backgroundColor: data.map((item, index) =>
                    resolveSliceColor(item.category_color, index, palette, chartColors)
                ),
                borderWidth: data.length > 1 ? 3 : 0,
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
        plugins: {legend: {display: false,},
            tooltip: {
                callbacks: {
                    label: (context) => {
                        const value = context.parsed;

                        const percentage = totalExpenses > 0
                            ? ((value / totalExpenses) * 100).toFixed(1)
                            : "0.0";

                        return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
                    },
                },
            },
        },
    };

    return (
        <section className="chart-card category-chart-card">
            <div className="chart-card-header">
                <div>
                    <h3>{t("dashboard.expenseByCategoryTitle")}</h3>
                    <p>{t("dashboard.expenseByCategoryDescription")}</p>
                </div>
            </div>

            {data.length > 0 ? (
                <div className="category-chart-content">

                    {/* Doughnut Chart */}
                    <div className="doughnut-chart-container">
                        <Doughnut
                            data={chartData}
                            options={options}/>
                            <div className="doughnut-center">
                            <span>{t("dashboard.totalExpensesLabel")}</span>
                            <strong>
                                {formatNumber(totalExpenses)}
                            </strong>

                            <small>{currency}</small>
                        </div>
                    </div>

                    {/* Category Details */}
                    <div className="category-chart-details">
                        {data.map((item, index) => {
                            const amount = Number(
                                item.total_amount || 0);
                                const percentage = totalExpenses > 0
                                ? (amount / totalExpenses) * 100
                                : 0;

                                const color = resolveSliceColor(
                                    item.category_color,
                                    index,
                                    palette,
                                    chartColors
                                );

                                return (
                                    <div
                                        className="category-detail-item"
                                        key={item.category_id || index}>
                                        <div className="category-detail-info">
                                            <span
                                                className="category-detail-dot"
                                                style={{backgroundColor: color,}}/>
                                                <span className="category-detail-name">{item.category_name}</span>
                                        </div>
                                        <div className="category-detail-values">
                                            <strong>{formatCurrency(amount)}</strong>
                                            <span>{percentage.toFixed(1)}%</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="chart-empty">{t("dashboard.noExpenseData")}</div>
            )}
            <p className="category-chart-note">{t("dashboard.expenseDistributionNote")}</p>
        </section>
    );
}

export default ExpenseCategoryChart;
