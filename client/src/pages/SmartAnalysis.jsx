
import {
    TrendingUp,
    TrendingDown,
    Wallet,
    RefreshCw,
} from "lucide-react";
import { useEffect, useState } from "react";
import useLanguage from "../hooks/useLanguage";
import useCurrency from "../hooks/useCurrency";
import Header from "../components/layout/Header";
import CustomDatePicker from "../components/common/CustomDatePicker";
import { getSmartAnalysis } from "../services/api";
import { formatCategoryLabel } from "../utils/entityLabels";
import "../styles/smart-analysis.css";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
// Get local date in YYYY-MM-DD format
const getLocalDate = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Get the first day of the current month
const getMonthStart = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}-01`;
};

// Format percentage
const formatPercentage = (value) => {
    if (value === null || value === undefined) {
        return "—";
    }

    return `${Number(value).toFixed(2)}%`;
};

function SmartAnalysis({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onNavigate,
    onLogout,
}) {
    const { t } = useLanguage();
    const { currency, numberFormat, convertFromVnd, formatCurrency, formatExactCurrency } = useCurrency();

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

    const [startDate, setStartDate] = useState(getMonthStart);
    const [endDate, setEndDate] = useState(getLocalDate);

    const [analysisData, setAnalysisData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    // Fetch Smart Analysis data
    useEffect(() => {
        let cancelled = false;
        const fetchAnalysis = async () => {setLoading(true);setError("");
            try {
                const response = await getSmartAnalysis(startDate,endDate);
                if (!cancelled) {
                    setAnalysisData(response.data);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message ||
                        t("smartAnalysis.loadFailed")
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchAnalysis();
        return () => {
            cancelled = true;
        };
    }, [startDate, endDate, retryCount, t]);

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    const handleRetry = () => {
        setRetryCount((count) => count + 1);
    };

    const summary = analysisData?.summary;
    const comparison = analysisData?.expense_comparison;
    const budget = analysisData?.budget_analysis;
    const monthlyTrend = (analysisData?.monthly_trend || []).map((item) => ({
        ...item,
        income: Number(item.income) || 0,
        expenses: Number(item.expenses ?? item.total_expenses) || 0,
    }));

    const translateInsight = (insight) => {
        const type = insight?.type;
        const titleKey = `smartAnalysis.insightTitles.${type}`;
        const translatedTitle = t(titleKey);
        const title =
            translatedTitle !== titleKey
                ? translatedTitle
                : type?.replaceAll("_", " ") || "";

        if (type === "highest_spending_category") {
            const template = t("smartAnalysis.insightMessages.highest_spending_category");
            const categoryLabel = formatCategoryLabel(
                insight.category_name,
                insight.category_icon,
                "-"
            );
            const msg = template
                .replace("{category}", categoryLabel)
                .replace("{amount}", formatCurrency(insight.total_amount))
                .replace("{percentage}", `${Number(insight.percentage || 0).toFixed(1)}%`);
            return { title, message: msg };
        }

        const msgKey = `smartAnalysis.insightMessages.${type}`;
        const translatedMsg = t(msgKey);
        const message =
            translatedMsg !== msgKey
                ? translatedMsg.replace(
                      "{percentage}",
                      `${Number(insight.percentage || 0).toFixed(1)}%`
                  )
                : insight.message || "";
        return { title, message };
    };

    const translateRecommendation = (recommendation) => {
        const type = recommendation?.type;
        const titleKey = `smartAnalysis.recommendationTitles.${type}`;
        const translatedTitle = t(titleKey);
        const title =
            translatedTitle !== titleKey
                ? translatedTitle
                : type?.replaceAll("_", " ") || "";

        const msgKey = `smartAnalysis.recommendationMessages.${type}`;
        const translatedMsg = t(msgKey);
        const message =
            translatedMsg !== msgKey
                ? translatedMsg
                : recommendation.message || "";
        return { title, message };
    };
    const totalIncome = Number(summary?.total_income) || 0;
    const netBalance = Number(summary?.net_balance) || 0;

    const savingsRate =
        totalIncome > 0
            ? (netBalance / totalIncome) * 100
            : null;

    return (
        <div className="dashboard-layout">
            <main className="dashboard-main">
                <Header
                    title={t("smartAnalysis.title")}
                    subtitle={t("smartAnalysis.subtitle")}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <div className="smart-analysis-content">

                    {/* Date Filter */}
                    <section className="smart-analysis-filter" data-tour="analysis-period">
                        <div>
                            <h2>
                                {t("smartAnalysis.overview")}
                            </h2>
                            <p>
                                {t("smartAnalysis.description")}
                            </p>
                        </div>

                        <div className="smart-analysis-date-filter">
                            <div>
                                <label htmlFor="analysis-start-date">
                                    {t("smartAnalysis.from")}
                                </label>

                                <CustomDatePicker
                                    id="analysis-start-date"
                                    value={startDate}
                                    max={endDate}
                                    required
                                    onChange={handleStartDateChange}
                                />
                            </div>

                            <div>
                                <label htmlFor="analysis-end-date">
                                    {t("smartAnalysis.to")}
                                </label>

                                <CustomDatePicker
                                    id="analysis-end-date"
                                    value={endDate}
                                    min={startDate}
                                    max={getLocalDate()}
                                    required
                                    onChange={handleEndDateChange}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Loading */}
                    {loading && (
                        <div className="smart-analysis-message">
                            <div className="loading-spinner" />
                            <p>{t("smartAnalysis.loading")}</p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="smart-analysis-error">
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={handleRetry}
                            >
                                <RefreshCw size={16} strokeWidth={2} />
                                {t("smartAnalysis.retry")}
                            </button>
                        </div>
                    )}

                    {/* Analysis Results */}
                    {!loading && !error && analysisData && (
                        <div className="smart-analysis-sections">

                            {/* Summary */}
                            <section className="analysis-section" data-tour="analysis-kpis">
                                <h2>
                                    {t("smartAnalysis.financialSummary")}
                                </h2>

                                <div className="analysis-summary-grid">
                                    <div className="analysis-card income">
                                        <div className="analysis-card-heading">
                                            <TrendingUp size={22} strokeWidth={2} />
                                            <span>
                                                {t("smartAnalysis.totalIncome")}
                                            </span>
                                        </div>
                                        <strong>
                                            {formatCurrency(summary?.total_income)}
                                        </strong>
                                    </div>

                                    <div className="analysis-card expense">
                                        <div className="analysis-card-heading">
                                            <TrendingDown size={22} strokeWidth={2} />
                                            <span>
                                                {t("smartAnalysis.totalExpenses")}
                                            </span>
                                        </div>
                                        <strong>
                                            {formatCurrency(summary?.total_expenses)}
                                        </strong>
                                    </div>

                                    <div className="analysis-card balance">
                                        <div className="analysis-card-heading">
                                            <Wallet size={22} strokeWidth={2} />
                                            <span>
                                                {t("smartAnalysis.netBalance")}
                                            </span>
                                        </div>
                                        <strong>
                                            {formatCurrency(summary?.net_balance)}
                                        </strong>
                                    </div>
                                    <div className="analysis-card savings">
                                    <div className="analysis-card-heading">
                                        <TrendingUp size={22} strokeWidth={2} />
                                        <span>
                                            {t("summary.savingsRate")}
                                        </span>
                                    </div>
                                    <strong>
                                        {formatPercentage(savingsRate)}
                                    </strong>
                                </div>
                                </div>
                            </section>

                            {/* Expense Comparison */}
                            <section className="analysis-section">
                                <h2>
                                    {t("smartAnalysis.expenseComparison")}
                                </h2>

                                <div className="analysis-panel">
                                    <div className="comparison-grid">
                                        <div>
                                            <span>
                                                {t("smartAnalysis.currentExpenses")}
                                            </span>
                                            <strong>
                                                {formatCurrency(
                                                    comparison?.current_expenses
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>
                                                {t("smartAnalysis.previousExpenses")}
                                            </span>
                                            <strong>
                                                {formatCurrency(
                                                    comparison?.previous_expenses
                                                )}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>
                                                {t("smartAnalysis.percentageChange")}
                                            </span>
                                            <strong>
                                                {formatPercentage(
                                                    comparison?.percentage_change
                                                )}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            </section>
                            {/* Monthly Spending Trend */}
<section className="analysis-section">
    <h2>
        {t("smartAnalysis.monthlyTrend")}
    </h2>

    <div className="analysis-panel">
        {monthlyTrend.length > 0 ? (
            <div className="analysis-trend-chart">
            <ResponsiveContainer width="100%" height="100%">
                {monthlyTrend.length <= 1 ? (
                    <BarChart
                        data={monthlyTrend}
                        margin={{
                            top: 10,
                            right: 30,
                            left: 10,
                            bottom: 20,
                        }}
                        barGap={12}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--chart-grid)"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            tickFormatter={(value) => {
                                const [year, month] = value.split("-");
                                return `${month}/${year}`;
                            }}
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                            tickMargin={10}
                        />

                        <YAxis
                            tickFormatter={(value) =>
                                new Intl.NumberFormat(numberFormat, {
                                    notation: "compact",
                                    maximumFractionDigits: 1,
                                }).format(convertFromVnd(value)) + ` ${currency}`
                            }
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                        />

                        <Tooltip
                            cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                            labelFormatter={(value) => {
                                const [year, month] = String(value).split("-");
                                return `${month}/${year}`;
                            }}
                            formatter={(value, name) => [
                                formatCurrency(value),
                                name,
                            ]}
                            contentStyle={{
                                backgroundColor: "var(--chart-tooltip-bg)",
                                color: "var(--chart-text)",
                                borderRadius: "10px",
                                border: "1px solid var(--chart-tooltip-border)",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                            }}
                            labelStyle={{
                                color: "var(--chart-text)",
                                fontWeight: 600,
                                marginBottom: "6px",
                            }}
                        />

                        <Legend
                            verticalAlign="bottom"
                            align="center"
                            iconType="circle"
                            wrapperStyle={{
                                paddingTop: "20px",
                                color: "var(--chart-text)",
                            }}
                        />

                        <Bar
                            dataKey="income"
                            name={t("smartAnalysis.income")}
                            fill="#16a36a"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={56}
                        />

                        <Bar
                            dataKey="expenses"
                            name={t("smartAnalysis.expenses")}
                            fill="#e05252"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={56}
                        />
                    </BarChart>
                ) : (
                    <LineChart
                        data={monthlyTrend}
                        margin={{
                            top: 10,
                            right: 30,
                            left: 10,
                            bottom: 20,
                        }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--chart-grid)"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="month"
                            tickFormatter={(value) => {
                                const [year, month] = value.split("-");
                                return `${month}/${year}`;
                            }}
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                            tickMargin={10}
                            minTickGap={20}
                        />

                        <YAxis
                            tickFormatter={(value) =>
                                new Intl.NumberFormat(numberFormat, {
                                    notation: "compact",
                                    maximumFractionDigits: 1,
                                }).format(convertFromVnd(value)) + ` ${currency}`
                            }
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                        />

                        <Tooltip
                            labelFormatter={(value) => {
                                const [year, month] = String(value).split("-");
                                return `${month}/${year}`;
                            }}
                            formatter={(value, name) => [
                                formatCurrency(value),
                                name,
                            ]}
                            contentStyle={{
                                backgroundColor: "var(--chart-tooltip-bg)",
                                color: "var(--chart-text)",
                                borderRadius: "10px",
                                border: "1px solid var(--chart-tooltip-border)",
                                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                            }}
                            labelStyle={{
                                color: "var(--chart-text)",
                                fontWeight: 600,
                                marginBottom: "6px",
                            }}
                        />

                        <Legend
                            verticalAlign="bottom"
                            align="center"
                            iconType="circle"
                            wrapperStyle={{
                                paddingTop: "20px",
                                color: "var(--chart-text)",
                            }}
                        />

                        <Line
                            type="monotone"
                            dataKey="income"
                            name={t("smartAnalysis.income")}
                            stroke="#16a36a"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                            activeDot={{ r: 7 }}
                            connectNulls
                        />

                        <Line
                            type="monotone"
                            dataKey="expenses"
                            name={t("smartAnalysis.expenses")}
                            stroke="#e05252"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                            activeDot={{ r: 7 }}
                            connectNulls
                        />
                    </LineChart>
                )}
            </ResponsiveContainer>
            </div>
        ) : (
            <p>{t("smartAnalysis.noTrendData")}</p>
        )}
    </div>
</section>
                            {/* Category Analysis */}
                            <section className="analysis-section" data-tour="analysis-insights">
                                <h2>
                                    {t("smartAnalysis.categoryAnalysis")}
                                </h2>

                                <div className="analysis-panel">
                                    {analysisData.category_analysis?.length > 0 ? (
                                        <div className="analysis-category-list">
                                            {analysisData.category_analysis.map(
                                                (category, index) => (
                                                    <div
                                                        className="analysis-category-item"
                                                        key={
                                                            category.category_id ||
                                                            category.category_name ||
                                                            index
                                                        }
                                                    >
                                                        <div className="analysis-category-info">
                                                            <strong>
                                                                {formatCategoryLabel(
                                                                    category.category_name ||
                                                                        category.name,
                                                                    category.category_icon
                                                                )}
                                                            </strong>

                                                            <span>
                                                                {formatCurrency(
                                                                    category.total_amount
                                                                )}
                                                                {formatBreakdownSuffix(
                                                                    category.currency_totals
                                                                )}
                                                            </span>
                                                        </div>

                                                        <div className="analysis-progress">
                                                            <div
                                                                className="analysis-progress-fill"
                                                                style={{
                                                                    width: `${Math.min(
                                                                        Math.max(
                                                                            Number(category.percentage) || 0,
                                                                            0
                                                                        ),
                                                                        100
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>

                                                        <span className="analysis-category-percentage">
                                                            {formatPercentage(
                                                                category.percentage
                                                            )}
                                                        </span>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <p>
                                            {t("smartAnalysis.noCategoryData")}
                                        </p>
                                    )}
                                </div>
                            </section>

                            {/* Budget Analysis */}
                            <section className="analysis-section">
                                <h2>
                                    {t("smartAnalysis.budgetAnalysis")}
                                </h2>

                                <div className="analysis-panel">
                                    {budget ? (
                                        <>
                                            <div className="budget-analysis-grid">
                                                <div>
                                                    <span>
                                                        {t("smartAnalysis.budgetAmount")}
                                                    </span>
                                                    <strong>
                                                        {formatCurrency(
                                                            budget.budget_amount
                                                        )}
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>
                                                        {t("smartAnalysis.budgetExpenses")}
                                                    </span>
                                                    <strong>
                                                        {formatCurrency(
                                                            budget.total_expenses
                                                        )}
                                                    </strong>
                                                </div>

                                                <div>
                                                    <span>
                                                        {t("smartAnalysis.remainingBudget")}
                                                    </span>
                                                    <strong>
                                                        {formatCurrency(
                                                            budget.remaining_budget
                                                        )}
                                                    </strong>
                                                </div>
                                            </div>

                                            <div className="budget-progress-heading">
                                                <span>
                                                    {t("smartAnalysis.budgetUsage")}
                                                </span>
                                                <strong>
                                                    {formatPercentage(
                                                        budget.usage_percentage
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="analysis-progress budget-progress">
                                                <div
                                                    className="analysis-progress-fill"
                                                    style={{
                                                        width: `${Math.min(
                                                            Math.max(
                                                                Number(budget.usage_percentage) || 0,
                                                                0
                                                            ),
                                                            100
                                                        )}%`,
                                                    }}
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <p>
                                            {t("smartAnalysis.noBudgetData")}
                                        </p>
                                    )}
                                </div>
                            </section>

                            {/* Insights */}
                            <section className="analysis-section">
                                <h2>
                                    {t("smartAnalysis.insights")}
                                </h2>

                                <div className="analysis-insight-list">
                                    {analysisData.insights?.length > 0 ? (
                                        analysisData.insights.map(
                                            (insight, index) => {
                                                const localized =
                                                    translateInsight(insight);
                                                return (
                                                    <div
                                                        className="analysis-insight-card"
                                                        key={`${insight.type}-${index}`}
                                                    >
                                                        <strong>
                                                            {localized.title}
                                                        </strong>
                                                        <p>
                                                            {localized.message}
                                                        </p>
                                                    </div>
                                                );
                                            }
                                        )
                                    ) : (
                                        <p>
                                            {t("smartAnalysis.noInsights")}
                                        </p>
                                    )}
                                </div>
                            </section>

                            {/* Recommendations */}
                            <section className="analysis-section">
                                <h2>
                                    {t("smartAnalysis.recommendations")}
                                </h2>

                                <div className="analysis-insight-list">
                                    {analysisData.recommendations?.length > 0 ? (
                                        analysisData.recommendations.map(
                                            (recommendation, index) => {
                                                const localized =
                                                    translateRecommendation(
                                                        recommendation
                                                    );
                                                return (
                                                    <div
                                                        className="analysis-recommendation-card"
                                                        key={`${recommendation.type}-${index}`}
                                                    >
                                                        <strong>
                                                            {localized.title}
                                                        </strong>
                                                        <p>
                                                            {localized.message}
                                                        </p>
                                                    </div>
                                                );
                                            }
                                        )
                                    ) : (
                                        <p>
                                            {t("smartAnalysis.noRecommendations")}
                                        </p>
                                    )}
                                </div>
                            </section>

                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default SmartAnalysis;
