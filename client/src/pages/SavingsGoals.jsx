import { useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    Minus,
    Pencil,
    Plus,
    Target,
    Trash2,
} from "lucide-react";
import Header from "../components/layout/Header";
import CustomSelect from "../components/common/CustomSelect";
import CustomDatePicker from "../components/common/CustomDatePicker";
import ConfirmModal from "../components/common/ConfirmModal";
import useLanguage from "../hooks/useLanguage";
import useCurrency from "../hooks/useCurrency";
import {
    getSavingsGoals,
    createSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
} from "../services/api";
import "../styles/savings-goals.css";

const getMonthsRemaining = (targetDateStr) => {
    if (!targetDateStr) return null;
    const now = new Date();
    const target = new Date(`${String(targetDateStr).slice(0, 10)}T00:00:00`);
    const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 0;
    return Math.max(1, Math.ceil(diffDays / 30));
};

const GOAL_EMOJIS = [
    "🎯",
    "🏠",
    "🚗",
    "✈️",
    "💻",
    "📱",
    "🎓",
    "💍",
    "🏥",
    "💰",
    "🛡️",
    "🎁",
];

function SavingsGoals({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onNavigate,
    onLogout,
}) {
    const { t } = useLanguage();
    const {
        currency: activeDisplayCurrency,
        enabledCurrencies,
        convertToVnd,
        formatCurrency,
        formatExactCurrency,
        formatWithConversion,
    } = useCurrency();

    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingGoalId, setEditingGoalId] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        targetAmount: "",
        currentAmount: "0",
        currency: activeDisplayCurrency || "VND",
        targetDate: "",
        icon: "",
    });

    const [adjustGoalId, setAdjustGoalId] = useState(null);
    const [adjustMode, setAdjustMode] = useState("deposit");
    const [adjustAmount, setAdjustAmount] = useState("");

    const [pendingDeleteGoal, setPendingDeleteGoal] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const loadGoals = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await getSavingsGoals();
                if (!cancelled) setGoals(res.data || []);
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || t("savingsGoals.loadFailed"));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        loadGoals();
        return () => {
            cancelled = true;
        };
    }, [t]);

    const summary = useMemo(() => {
        let completed = 0;
        let totalSavedVnd = 0;
        let totalTargetVnd = 0;
        for (const g of goals) {
            const cur = Number(g.current_amount) || 0;
            const tgt = Number(g.target_amount) || 0;
            if (tgt > 0 && cur >= tgt) completed += 1;
            const code = g.currency || "VND";
            totalSavedVnd += convertToVnd(cur, code);
            totalTargetVnd += convertToVnd(tgt, code);
        }
        return {
            total: goals.length,
            completed,
            totalSavedVnd,
            totalTargetVnd,
        };
    }, [goals, convertToVnd]);

    const resetForm = () => {
        setFormData({
            name: "",
            targetAmount: "",
            currentAmount: "0",
            currency: activeDisplayCurrency || enabledCurrencies[0] || "VND",
            targetDate: "",
            icon: "",
        });
        setEditingGoalId(null);
        setShowForm(false);
    };

    useEffect(() => {
        const handleTourAction = (event) => {
            const action = event.detail?.action;
            if (action === "goals:open-form") {
                setEditingGoalId(null);
                setShowForm(true);
            } else if (
                action === "goals:close-form" ||
                action === "tour:cleanup"
            ) {
                setShowForm(false);
            }
        };
        window.addEventListener("devo-tour-action", handleTourAction);
        return () =>
            window.removeEventListener("devo-tour-action", handleTourAction);
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!formData.name.trim() || Number(formData.targetAmount) <= 0) return;

        setSaving(true);
        setError("");
        try {
            const payload = {
                name: formData.name.trim(),
                targetAmount: Number(formData.targetAmount),
                currentAmount: Math.max(0, Number(formData.currentAmount) || 0),
                currency: formData.currency || "VND",
                targetDate: formData.targetDate || null,
                icon: formData.icon.trim() || "target",
            };

            if (editingGoalId) {
                const res = await updateSavingsGoal(editingGoalId, payload);
                setGoals((prev) =>
                    prev.map((item) =>
                        item.goal_id === editingGoalId ? res.data : item
                    )
                );
            } else {
                const res = await createSavingsGoal(payload);
                setGoals((prev) => [res.data, ...prev]);
            }
            resetForm();
        } catch (err) {
            setError(err.message || t("savingsGoals.saveFailed"));
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (goal) => {
        setEditingGoalId(goal.goal_id);
        setFormData({
            name: goal.name || "",
            targetAmount: String(goal.target_amount ?? ""),
            currentAmount: String(goal.current_amount ?? "0"),
            currency: goal.currency || "VND",
            targetDate: goal.target_date ? String(goal.target_date).slice(0, 10) : "",
            icon: goal.icon && goal.icon !== "target" ? goal.icon : "",
        });
        setShowForm(true);
    };

    const handleApplyAdjust = async (goal) => {
        const delta = Number(adjustAmount);
        if (!Number.isFinite(delta) || delta <= 0) return;

        const current = Number(goal.current_amount) || 0;
        const nextAmount =
            adjustMode === "deposit"
                ? current + delta
                : Math.max(0, current - delta);

        setSaving(true);
        setError("");
        try {
            const res = await updateSavingsGoal(goal.goal_id, {
                currentAmount: nextAmount,
            });
            setGoals((prev) =>
                prev.map((item) =>
                    item.goal_id === goal.goal_id ? res.data : item
                )
            );
            setAdjustGoalId(null);
            setAdjustAmount("");
        } catch (err) {
            setError(err.message || t("savingsGoals.saveFailed"));
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!pendingDeleteGoal) return;
        setDeleting(true);
        setError("");
        try {
            await deleteSavingsGoal(pendingDeleteGoal.goal_id);
            setGoals((prev) =>
                prev.filter((item) => item.goal_id !== pendingDeleteGoal.goal_id)
            );
            setPendingDeleteGoal(null);
        } catch (err) {
            setError(err.message || t("savingsGoals.deleteFailed"));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="dashboard-layout">
            <main className="dashboard-main">
                <Header
                    title={t("savingsGoals.title")}
                    subtitle={t("savingsGoals.subtitle")}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <div className="dashboard-content savings-goals-page">
                    {error && (
                        <div className="dashboard-error" role="alert">
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Summary KPIs */}
                    <section className="goals-summary-grid" data-tour="goals-summary">
                        <article className="goals-summary-card">
                            <span>{t("savingsGoals.totalSaved")}</span>
                            <strong className="cb-income">
                                {formatCurrency(summary.totalSavedVnd)}
                            </strong>
                        </article>
                        <article className="goals-summary-card">
                            <span>{t("savingsGoals.totalTarget")}</span>
                            <strong>
                                {formatCurrency(summary.totalTargetVnd)}
                            </strong>
                        </article>
                        <article className="goals-summary-card">
                            <span>{t("savingsGoals.completedGoals")}</span>
                            <strong>
                                {summary.completed} / {summary.total}
                            </strong>
                        </article>
                    </section>

                    <div className="goals-toolbar">
                        <h2>{t("savingsGoals.myGoals")}</h2>
                        <button
                            type="button"
                            className="add-transaction-button"
                            data-tour="goals-add-btn"
                            onClick={() => {
                                resetForm();
                                setShowForm(true);
                            }}
                        >
                            <Plus size={18} strokeWidth={2} />
                            {t("savingsGoals.addGoal")}
                        </button>
                    </div>

                    {showForm && (
                        <form className="goals-form-card" onSubmit={handleSubmit}>
                            <h3>
                                {editingGoalId
                                    ? t("savingsGoals.editGoal")
                                    : t("savingsGoals.addGoal")}
                            </h3>
                            <div className="goals-form-grid">
                                <div className="form-group" data-tour="goals-form-name">
                                    <label htmlFor="goal-name">
                                        {t("savingsGoals.goalName")}
                                    </label>
                                    <input
                                        id="goal-name"
                                        type="text"
                                        maxLength={120}
                                        required
                                        placeholder={t("savingsGoals.goalNamePlaceholder")}
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="form-group" data-tour="goals-form-target">
                                    <label htmlFor="goal-target">
                                        {t("savingsGoals.targetAmount")}
                                    </label>
                                    <div className="transaction-amount-input-row">
                                        <input
                                            id="goal-target"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            required
                                            value={formData.targetAmount}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    targetAmount: e.target.value,
                                                })
                                            }
                                        />
                                        {enabledCurrencies.length > 1 && (
                                            <CustomSelect
                                                id="goal-currency"
                                                className="transaction-currency-select"
                                                value={formData.currency}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        currency: e.target.value,
                                                    })
                                                }
                                            >
                                                {enabledCurrencies.map((code) => (
                                                    <option key={code} value={code}>
                                                        {code}
                                                    </option>
                                                ))}
                                            </CustomSelect>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="goal-current">
                                        {t("savingsGoals.currentAmount")}
                                    </label>
                                    <input
                                        id="goal-current"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={formData.currentAmount}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                currentAmount: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="form-group" data-tour="goals-form-date">
                                    <label htmlFor="goal-date">
                                        {t("savingsGoals.targetDate")}
                                    </label>
                                    <CustomDatePicker
                                        id="goal-date"
                                        value={formData.targetDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                targetDate: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="form-group goal-emoji-field" data-tour="goals-form-icon">
                                <label htmlFor="goal-icon">
                                    {t("paymentMethods.iconOptional")}
                                </label>
                                <div className="emoji-picker-row">
                                    {GOAL_EMOJIS.map((emoji) => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            className={`emoji-chip-btn ${
                                                formData.icon === emoji ? "selected" : ""
                                            }`}
                                            onClick={() =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    icon: prev.icon === emoji ? "" : emoji,
                                                }))
                                            }
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                                <div className="custom-emoji-input-row">
                                    <input
                                        id="goal-icon"
                                        type="text"
                                        className="custom-emoji-input"
                                        value={formData.icon}
                                        maxLength={12}
                                        placeholder={t("categories.customIconPlaceholder")}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                icon: e.target.value,
                                            })
                                        }
                                    />
                                    {formData.icon && (
                                        <button
                                            type="button"
                                            className="custom-emoji-clear"
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    icon: "",
                                                })
                                            }
                                        >
                                            {t("categories.clearIcon")}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="goals-form-actions">
                                <button
                                    type="button"
                                    className="cancel-transaction-button"
                                    onClick={resetForm}
                                >
                                    {t("common.cancel")}
                                </button>
                                <button
                                    type="submit"
                                    className="save-transaction-button"
                                    data-tour="goals-form-save"
                                    disabled={saving}
                                >
                                    {t("savingsGoals.saveGoal")}
                                </button>
                            </div>
                        </form>
                    )}

                    {loading ? (
                        <div className="dashboard-message">
                            <div className="loading-spinner" />
                            <p>{t("savingsGoals.loading")}</p>
                        </div>
                    ) : goals.length === 0 ? (
                        <div className="goals-empty-card">
                            <Target size={32} />
                            <p>{t("savingsGoals.empty")}</p>
                        </div>
                    ) : (
                        <div className="goals-grid">
                            {goals.map((goal) => {
                                const current = Number(goal.current_amount) || 0;
                                const target = Number(goal.target_amount) || 0;
                                const remaining = Math.max(0, target - current);
                                const pct =
                                    target > 0
                                        ? Math.min(100, (current / target) * 100)
                                        : 0;
                                const isDone = target > 0 && current >= target;
                                const code = goal.currency || "VND";
                                const monthsLeft = getMonthsRemaining(goal.target_date);
                                const monthlyNeeded =
                                    monthsLeft && remaining > 0
                                        ? remaining / monthsLeft
                                        : null;
                                const isAdjusting = adjustGoalId === goal.goal_id;

                                return (
                                    <article
                                        key={goal.goal_id}
                                        className={`goal-card ${isDone ? "completed" : ""}`}
                                    >
                                        <div className="goal-card-header">
                                            <div className="goal-card-title">
                                                <span className="goal-icon-badge">
                                                    {goal.icon && goal.icon !== "target" ? (
                                                        <span className="goal-emoji-glyph">
                                                            {goal.icon}
                                                        </span>
                                                    ) : isDone ? (
                                                        <CheckCircle2 size={18} />
                                                    ) : (
                                                        <Target size={18} />
                                                    )}
                                                </span>
                                                <div>
                                                    <h3>{goal.name}</h3>
                                                    {goal.target_date && (
                                                        <span className="goal-deadline">
                                                            {t("savingsGoals.due")}:{" "}
                                                            {String(goal.target_date).slice(
                                                                0,
                                                                10
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="goal-card-actions">
                                                <button
                                                    type="button"
                                                    className="icon-button edit-button"
                                                    onClick={() => handleEdit(goal)}
                                                    aria-label={t("savingsGoals.editGoal")}
                                                >
                                                    <Pencil size={15} />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="icon-button delete-button"
                                                    onClick={() =>
                                                        setPendingDeleteGoal(goal)
                                                    }
                                                    aria-label={t("common.delete")}
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="goal-progress-amounts">
                                            <div className="goal-progress-row">
                                                <strong className="goal-current-amt">
                                                    {formatExactCurrency(current, code)}
                                                </strong>
                                                <span className="goal-amount-sep">/</span>
                                                <strong className="goal-target-amt">
                                                    {formatExactCurrency(target, code)}
                                                </strong>
                                            </div>
                                            {code !== activeDisplayCurrency && (
                                                <div className="goal-converted-sub">
                                                    ({formatCurrency(convertToVnd(current, code))} /{" "}
                                                    {formatCurrency(convertToVnd(target, code))})
                                                </div>
                                            )}
                                        </div>

                                        <div className="goal-progress-track">
                                            <div
                                                className="goal-progress-fill"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>

                                        <div className="goal-meta-row">
                                            <span className="goal-pct">
                                                {isDone
                                                    ? t("savingsGoals.achieved")
                                                    : `${pct.toFixed(1)}%`}
                                            </span>
                                            {!isDone && (
                                                <span className="goal-remaining">
                                                    {t("savingsGoals.remaining")}:{" "}
                                                    {formatWithConversion(remaining, code)}
                                                </span>
                                            )}
                                        </div>

                                        {monthlyNeeded && (
                                            <p className="goal-pace-hint">
                                                {t("savingsGoals.paceHint")}{" "}
                                                <strong>
                                                    {formatWithConversion(
                                                        monthlyNeeded,
                                                        code
                                                    )}
                                                </strong>
                                                /{t("savingsGoals.perMonth")}
                                            </p>
                                        )}

                                        {isAdjusting ? (
                                            <div className="goal-adjust-box">
                                                <input
                                                    type="number"
                                                    min="0.01"
                                                    step="0.01"
                                                    placeholder={t(
                                                        "savingsGoals.enterAmount"
                                                    )}
                                                    value={adjustAmount}
                                                    onChange={(e) =>
                                                        setAdjustAmount(e.target.value)
                                                    }
                                                />
                                                <button
                                                    type="button"
                                                    className="save-transaction-button goal-mini-btn"
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleApplyAdjust(goal)
                                                    }
                                                >
                                                    {t("savingsGoals.confirm")}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="cancel-transaction-button goal-mini-btn"
                                                    onClick={() => {
                                                        setAdjustGoalId(null);
                                                        setAdjustAmount("");
                                                    }}
                                                >
                                                    {t("common.cancel")}
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="goal-quick-buttons">
                                                <button
                                                    type="button"
                                                    className="goal-fund-btn deposit"
                                                    onClick={() => {
                                                        setAdjustGoalId(goal.goal_id);
                                                        setAdjustMode("deposit");
                                                        setAdjustAmount("");
                                                    }}
                                                >
                                                    <Plus size={14} />
                                                    {t("savingsGoals.addFunds")}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="goal-fund-btn withdraw"
                                                    disabled={current <= 0}
                                                    onClick={() => {
                                                        setAdjustGoalId(goal.goal_id);
                                                        setAdjustMode("withdraw");
                                                        setAdjustAmount("");
                                                    }}
                                                >
                                                    <Minus size={14} />
                                                    {t("savingsGoals.withdraw")}
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            <ConfirmModal
                isOpen={Boolean(pendingDeleteGoal)}
                title={t("savingsGoals.deleteGoal")}
                message={t("savingsGoals.confirmDelete")}
                confirmLabel={t("common.delete")}
                cancelLabel={t("common.cancel")}
                busy={deleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setPendingDeleteGoal(null)}
            />
        </div>
    );
}

export default SavingsGoals;
