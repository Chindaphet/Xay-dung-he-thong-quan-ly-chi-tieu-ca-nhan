import { useEffect, useMemo, useState } from "react";
import {
    Award,
    CheckCircle2,
    Flame,
    Globe,
    Lock,
    Sparkles,
    Target,
    Trophy,
    Wallet,
} from "lucide-react";
import Header from "../components/layout/Header";
import useLanguage from "../hooks/useLanguage";
import {
    getBudgetOverview,
    getSavingsGoals,
    getTransactions,
} from "../services/api";
import "../styles/achievements.css";

const computeStreaks = (transactions) => {
    const uniqueDays = Array.from(
        new Set(
            transactions
                .map((tx) => String(tx.transaction_date || "").slice(0, 10))
                .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
        )
    ).sort();

    if (uniqueDays.length === 0) return { current: 0, longest: 0 };

    let longest = 1;
    let run = 1;
    for (let i = 1; i < uniqueDays.length; i += 1) {
        const prev = new Date(`${uniqueDays[i - 1]}T00:00:00Z`);
        const curr = new Date(`${uniqueDays[i]}T00:00:00Z`);
        const diffDays = Math.round((curr - prev) / 86400000);
        if (diffDays === 1) {
            run += 1;
            if (run > longest) longest = run;
        } else {
            run = 1;
        }
    }

    // Check if the latest streak touches today or yesterday
    const latest = new Date(`${uniqueDays[uniqueDays.length - 1]}T00:00:00Z`);
    const now = new Date();
    const todayUtc = new Date(
        Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    );
    const daysSinceLatest = Math.round((todayUtc - latest) / 86400000);
    const current = daysSinceLatest <= 1 ? run : 0;

    return { current, longest };
};

function Achievements({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onNavigate,
    onLogout,
}) {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [transactions, setTransactions] = useState([]);
    const [hasBudget, setHasBudget] = useState(false);
    const [goalsCount, setGoalsCount] = useState(0);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            setError("");
            try {
                const now = new Date();
                const currentMonth = `${now.getFullYear()}-${String(
                    now.getMonth() + 1
                ).padStart(2, "0")}`;

                const [txRes, budgetRes, goalsRes] = await Promise.all([
                    getTransactions(),
                    getBudgetOverview(currentMonth).catch(() => null),
                    getSavingsGoals().catch(() => ({ data: [] })),
                ]);

                if (!cancelled) {
                    setTransactions(txRes?.data?.transactions || []);
                    setHasBudget(Boolean(budgetRes?.data?.budget));
                    setGoalsCount((goalsRes?.data || []).length);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || t("achievements.loadFailed"));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [t]);

    const stats = useMemo(() => {
        const streaks = computeStreaks(transactions);
        const txCount = transactions.length;
        const distinctCurrencies = new Set(
            transactions.map((tx) => tx.original_currency || "VND")
        ).size;

        const badges = [
            {
                id: "first_step",
                icon: Sparkles,
                xp: 50,
                current: Math.min(txCount, 1),
                target: 1,
                unlocked: txCount >= 1,
            },
            {
                id: "consistent_tracker",
                icon: Award,
                xp: 120,
                current: Math.min(txCount, 10),
                target: 10,
                unlocked: txCount >= 10,
            },
            {
                id: "streak_builder",
                icon: Flame,
                xp: 150,
                current: Math.min(streaks.longest, 3),
                target: 3,
                unlocked: streaks.longest >= 3,
            },
            {
                id: "budget_master",
                icon: Wallet,
                xp: 100,
                current: hasBudget ? 1 : 0,
                target: 1,
                unlocked: hasBudget,
            },
            {
                id: "multi_currency",
                icon: Globe,
                xp: 100,
                current: Math.min(distinctCurrencies, 2),
                target: 2,
                unlocked: distinctCurrencies >= 2,
            },
            {
                id: "goal_setter",
                icon: Target,
                xp: 100,
                current: Math.min(goalsCount, 1),
                target: 1,
                unlocked: goalsCount >= 1,
            },
        ];

        const unlockedCount = badges.filter((b) => b.unlocked).length;
        const totalXp =
            txCount * 10 +
            badges.reduce((sum, b) => sum + (b.unlocked ? b.xp : 0), 0);
        const level = Math.floor(totalXp / 200) + 1;
        const levelProgressPct = ((totalXp % 200) / 200) * 100;

        return {
            streaks,
            badges,
            unlockedCount,
            totalXp,
            level,
            levelProgressPct,
        };
    }, [transactions, hasBudget, goalsCount]);

    return (
        <div className="dashboard-layout">
            <main className="dashboard-main">
                <Header
                    title={t("achievements.title")}
                    subtitle={t("achievements.subtitle")}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <div className="dashboard-content achievements-page">
                    {error && (
                        <div className="dashboard-error" role="alert">
                            <p>{error}</p>
                        </div>
                    )}

                    {loading ? (
                        <div className="dashboard-message">
                            <div className="loading-spinner" />
                            <p>{t("achievements.loading")}</p>
                        </div>
                    ) : (
                        <>
                            {/* Level & Streak Hero Strip */}
                            <section className="achievements-hero-grid">
                                <article className="achievement-stat-card level-card">
                                    <div className="achievement-stat-head">
                                        <span className="achievement-stat-icon">
                                            <Trophy size={20} />
                                        </span>
                                        <div>
                                            <span>{t("achievements.level")}</span>
                                            <strong>
                                                Lv. {stats.level} ({stats.totalXp} XP)
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="achievement-progress-track">
                                        <div
                                            className="achievement-progress-fill"
                                            style={{
                                                width: `${stats.levelProgressPct}%`,
                                            }}
                                        />
                                    </div>
                                    <small>
                                        {200 - (stats.totalXp % 200)} XP{" "}
                                        {t("achievements.toNextLevel")}
                                    </small>
                                </article>

                                <article className="achievement-stat-card">
                                    <div className="achievement-stat-head">
                                        <span className="achievement-stat-icon streak">
                                            <Flame size={20} />
                                        </span>
                                        <div>
                                            <span>
                                                {t("achievements.currentStreak")}
                                            </span>
                                            <strong>
                                                {stats.streaks.current}{" "}
                                                {t("achievements.days")}
                                            </strong>
                                        </div>
                                    </div>
                                    <small>
                                        {t("achievements.longestStreak")}:{" "}
                                        {stats.streaks.longest}{" "}
                                        {t("achievements.days")}
                                    </small>
                                </article>

                                <article className="achievement-stat-card">
                                    <div className="achievement-stat-head">
                                        <span className="achievement-stat-icon unlocked">
                                            <CheckCircle2 size={20} />
                                        </span>
                                        <div>
                                            <span>
                                                {t("achievements.badgesUnlocked")}
                                            </span>
                                            <strong>
                                                {stats.unlockedCount} /{" "}
                                                {stats.badges.length}
                                            </strong>
                                        </div>
                                    </div>
                                    <small>
                                        {t("achievements.keepGoing")}
                                    </small>
                                </article>
                            </section>

                            {/* Badges Grid */}
                            <section className="achievements-section">
                                <h2>{t("achievements.allBadges")}</h2>
                                <div className="achievements-badge-grid">
                                    {stats.badges.map((badge) => {
                                        const Icon = badge.icon;
                                        const pct = Math.min(
                                            100,
                                            (badge.current / badge.target) * 100
                                        );
                                        return (
                                            <article
                                                key={badge.id}
                                                className={`achievement-badge-card ${
                                                    badge.unlocked
                                                        ? "unlocked"
                                                        : "locked"
                                                }`}
                                            >
                                                <div className="badge-card-top">
                                                    <span className="badge-icon-box">
                                                        <Icon size={20} />
                                                    </span>
                                                    <span
                                                        className={`badge-status-pill ${
                                                            badge.unlocked
                                                                ? "unlocked"
                                                                : "locked"
                                                        }`}
                                                    >
                                                        {badge.unlocked ? (
                                                            <>
                                                                <CheckCircle2
                                                                    size={13}
                                                                />
                                                                {t(
                                                                    "achievements.unlocked"
                                                                )}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Lock size={13} />
                                                                {t(
                                                                    "achievements.locked"
                                                                )}
                                                            </>
                                                        )}
                                                    </span>
                                                </div>

                                                <h3>
                                                    {t(
                                                        `achievements.badges.${badge.id}.title`
                                                    )}
                                                </h3>
                                                <p>
                                                    {t(
                                                        `achievements.badges.${badge.id}.desc`
                                                    )}
                                                </p>

                                                <div className="badge-footer">
                                                    <div className="achievement-progress-track">
                                                        <div
                                                            className="achievement-progress-fill"
                                                            style={{
                                                                width: `${pct}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="badge-footer-meta">
                                                        <span>
                                                            {badge.current} /{" "}
                                                            {badge.target}
                                                        </span>
                                                        <span className="badge-xp">
                                                            +{badge.xp} XP
                                                        </span>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default Achievements;
