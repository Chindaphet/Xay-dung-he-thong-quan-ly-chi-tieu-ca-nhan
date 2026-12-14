
import {
    Plus,
    Search,
    Pencil,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import "../styles/payment-methods.css";
import Header from "../components/layout/Header";
import CustomSelect from "../components/common/CustomSelect";
import ConfirmModal from "../components/common/ConfirmModal";
import useLanguage from "../hooks/useLanguage";

import {
    getPaymentMethods,
    createPaymentMethod,
    updatePaymentMethod,
    togglePaymentMethod,
    deletePaymentMethod,
} from "../services/api";

function PaymentMethods({
    user,
    isSidebarOpen,
    onToggleSidebar,
    onNavigate,
    onLogout,
}) {
    const { t } = useLanguage();

    const [paymentMethods, setPaymentMethods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [pendingDeleteMethod, setPendingDeleteMethod] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        if (!pendingDeleteMethod) return;
        setDeleting(true);
        setError("");
        try {
            await deletePaymentMethod(pendingDeleteMethod.payment_method_id);
            setPendingDeleteMethod(null);
            setRetryCount((prev) => prev + 1);
        } catch (err) {
            setError(err.message || t("paymentMethods.deleteFailed"));
            setPendingDeleteMethod(null);
        } finally {
            setDeleting(false);
        }
    };

    const PAYMENT_METHOD_EMOJIS = [
        "💵",
        "🏦",
        "💳",
        "📱",
        "🪙",
        "💎",
        "🧾",
        "🛍️",
        "🌐",
        "💼",
    ];

    const [formData, setFormData] = useState({
        name: "",
        type: "cash",
        icon: "",
        color: "",
    });

    useEffect(() => {
        const fetchPaymentMethods = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getPaymentMethods(true);
                setPaymentMethods(response.data || []);
            } catch (err) {
                setError(
                    err.message || t("paymentMethods.loadFailed")
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPaymentMethods();
    }, [retryCount, t]);

    const resetForm = () => {
        setFormData({
            name: "",
            type: "cash",
            icon: "",
            color: "",
        });

        setEditingId(null);
        setShowForm(false);
        setError("");
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleEdit = (method) => {
        setEditingId(method.payment_method_id);

        setFormData({
            name: method.name,
            type: method.type || "cash",
            icon: method.icon || "",
            color: method.color || "",
        });

        setShowForm(true);
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const name = formData.name.trim();

        if (!name) {
            setError(t("paymentMethods.nameRequired"));
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            if (editingId) {
                await updatePaymentMethod(editingId, {
                    name,
                    type: formData.type,
                    icon: formData.icon.trim() || null,
                    color: formData.color.trim() || null,
                });
            } else {
                await createPaymentMethod({
                    name,
                    type: formData.type,
                    icon: formData.icon.trim() || null,
                    color: formData.color.trim() || null,
                });
            }

            resetForm();
            setRetryCount((count) => count + 1);
        } catch (err) {
            setError(
                err.message ||
                (editingId
                    ? t("paymentMethods.updateFailed")
                    : t("paymentMethods.createFailed"))
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggle = async (method) => {
        try {
            await togglePaymentMethod(
                method.payment_method_id,
                !method.is_active
            );

            setRetryCount((count) => count + 1);
        } catch (err) {
            setError(
                err.message || t("paymentMethods.statusFailed")
            );
        }
    };

    const handleRetry = () => {
        setRetryCount((count) => count + 1);
    };
    const filteredPaymentMethods = paymentMethods.filter((method) => {
    const matchesSearch = method.name
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());

    const matchesType =
        filterType === "all" || method.type === filterType;

    const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "active" && method.is_active) ||
        (filterStatus === "inactive" && !method.is_active);

    return matchesSearch && matchesType && matchesStatus;
    });
    const activePaymentMethods = paymentMethods.filter(
        (method) => method.is_active
    );
    const inactivePaymentMethods = paymentMethods.filter(
        (method) => !method.is_active
    );
        return (
        <div className="app-layout">
            <main className="main-content">
                <Header
                    title={t("paymentMethods.title")}
                    subtitle={t("paymentMethods.subtitle")}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <section className="page-content">
                    <div className="page-header">
                        <div>
                            <h1>{t("paymentMethods.title")}</h1>
                            <p>{t("paymentMethods.subtitle")}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setError("");
                                setShowForm((previous) => !previous);
                            }}
                        >
                            <Plus size={18} strokeWidth={2} />
                            {t("paymentMethods.add")}
                        </button>
                    </div>
                    <div className="payment-method-summary">
                        <div className="summary-card">
                            <span>{t("paymentMethods.total")}</span>
                            <strong>{paymentMethods.length}</strong>
                        </div>

                        <div className="summary-card">
                            <span>{t("paymentMethods.active")}</span>
                            <strong>{activePaymentMethods.length}</strong>
                        </div>

                        <div className="summary-card">
                            <span>{t("paymentMethods.inactive")}</span>
                            <strong>{inactivePaymentMethods.length}</strong>
                        </div>
                    </div>
                    {error && (
                        <div className="error-message">
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={handleRetry}
                            >
                                {t("paymentMethods.retry")}
                            </button>
                        </div>
                    )}

                    {showForm && (
                        <form
                            className="category-form"
                            onSubmit={handleSubmit}
                        >
                            <h2>
                                {editingId
                                    ? t("paymentMethods.edit")
                                    : t("paymentMethods.addNew")}
                            </h2>

                            <div className="form-group">
                                <label htmlFor="payment-name">
                                    {t("paymentMethods.name")}
                                </label>

                                <input
                                    id="payment-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder={t("paymentMethods.enterName")}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="payment-type">
                                    {t("paymentMethods.type")}
                                </label>

                                
<CustomSelect
    id="payment-type"
    name="type"
    value={formData.type}
    onChange={handleInputChange}
    required
>
    <option value="cash">
        {t("paymentMethods.cash")}
    </option>

    <option value="bank_transfer">
        {t("paymentMethods.bankTransfer")}
    </option>

    <option value="credit_card">
        {t("paymentMethods.creditCard")}
    </option>

    <option value="debit_card">
        {t("paymentMethods.debitCard")}
    </option>

    <option value="e_wallet">
        {t("paymentMethods.eWallet")}
    </option>

    <option value="other">
        {t("paymentMethods.other")}
    </option>
</CustomSelect>
                            </div>

                            <div className="form-group">
                                <label htmlFor="payment-icon">
                                    {t("paymentMethods.iconOptional")}
                                </label>
                                <div className="emoji-picker-row">
                                    {PAYMENT_METHOD_EMOJIS.map((emoji) => (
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
                                        id="payment-icon"
                                        type="text"
                                        name="icon"
                                        className="custom-emoji-input"
                                        value={formData.icon}
                                        onChange={handleInputChange}
                                        placeholder={t("categories.customIconPlaceholder")}
                                        maxLength={12}
                                    />
                                    {formData.icon && (
                                        <button
                                            type="button"
                                            className="custom-emoji-clear"
                                            onClick={() =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    icon: "",
                                                }))
                                            }
                                        >
                                            {t("categories.clearIcon")}
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="payment-color">
                                    {t("paymentMethods.colorOptional")}
                                </label>
                                <div className="payment-color-picker-row">
                                    <input
                                        id="payment-color"
                                        type="color"
                                        name="color"
                                        className="payment-color-native"
                                        value={formData.color || "#3B82F6"}
                                        onChange={handleInputChange}
                                    />
                                    {formData.color && (
                                        <>
                                            <span className="payment-color-hex">
                                                {formData.color.toUpperCase()}
                                            </span>
                                            <button
                                                type="button"
                                                className="custom-emoji-clear"
                                                onClick={() =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        color: "",
                                                    }))
                                                }
                                            >
                                                {t("paymentMethods.clearColor")}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
<div className="payment-method-form-actions">
    <button
        type="submit"
        className="payment-method-save-button"
        disabled={submitting}
    >
        {submitting
            ? t("paymentMethods.saving")
            : editingId
                ? t("paymentMethods.update")
                : t("paymentMethods.save")}
    </button>

    <button
        type="button"
        className="payment-method-cancel-button"
        onClick={resetForm}
        disabled={submitting}
    >
        {t("paymentMethods.cancel")}
    </button>
</div>
                        </form>
                    )}
                    <div className="payment-method-filters">
                    <div className="payment-method-search">
                    <Search size={18} strokeWidth={2} />
                    <input
                        type="text"
                        placeholder={t("paymentMethods.search")}
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />
                </div>

    <CustomSelect
        value={filterType}
        onChange={(event) => setFilterType(event.target.value)}
    >
        <option value="all">{t("paymentMethods.allTypes")}</option>
        <option value="cash">{t("paymentMethods.cash")}</option>
        <option value="bank_transfer">{t("paymentMethods.bankTransfer")}</option>
        <option value="credit_card">{t("paymentMethods.creditCard")}</option>
        <option value="debit_card">{t("paymentMethods.debitCard")}</option>
        <option value="e_wallet">{t("paymentMethods.eWallet")}</option>
        <option value="other">{t("paymentMethods.other")}</option>
    </CustomSelect>

    <CustomSelect
        value={filterStatus}
        onChange={(event) => setFilterStatus(event.target.value)}
    >
        <option value="all">{t("paymentMethods.allStatuses")}</option>
        <option value="active">{t("paymentMethods.active")}</option>
        <option value="inactive">{t("paymentMethods.inactive")}</option>
    </CustomSelect>
</div>
                    <div className="categories-list">
                        {loading ? (
                            <p>{t("paymentMethods.loading")}</p>
                        ) : (
                            <>
                                <p className="categories-count">
                                    {filteredPaymentMethods.length}{" "}
                                    {t("paymentMethods.found")}
                                </p>

                                
<div className="payment-method-grid">
    {filteredPaymentMethods.length === 0 ? (
        <p>{t("paymentMethods.empty")}</p>
    ) : (
        filteredPaymentMethods.map((method) => (
            <div
                className="payment-method-card"
                key={method.payment_method_id}
            >
                <div className="payment-method-card-info">
                    <div className="payment-method-details">
                        <span className="payment-method-name">
                            {method.color && (
                                <span
                                    className="payment-method-color-dot"
                                    style={{ backgroundColor: method.color }}
                                />
                            )}
                            {method.icon ? `${method.icon} ` : ""}
                            {method.name}
                        </span>

                        <div className="payment-method-meta">
                            {method.type && (
                                <span className="payment-method-type-badge">
                                    {t(
                                        method.type === "bank_transfer"
                                            ? "paymentMethods.bankTransfer"
                                            : method.type === "credit_card"
                                              ? "paymentMethods.creditCard"
                                              : method.type === "debit_card"
                                                ? "paymentMethods.debitCard"
                                                : method.type === "e_wallet"
                                                  ? "paymentMethods.eWallet"
                                                  : method.type === "other"
                                                    ? "paymentMethods.other"
                                                    : "paymentMethods.cash"
                                    )}
                                </span>
                            )}

                            <span
                                className={`payment-method-status ${
                                    method.is_active ? "active" : "inactive"
                                }`}
                            >
                                {method.is_active
                                    ? t("paymentMethods.active")
                                    : t("paymentMethods.inactive")}
                            </span>
                        </div>
                    </div>
                </div>

                {!method.is_default && (
                    <div className="payment-method-card-actions">
                    <button
                        type="button"
                        className="icon-button edit-button"
                        onClick={() => handleEdit(method)}
                        aria-label={t("paymentMethods.edit")}
                        title={t("paymentMethods.edit")}
                    >
                        <Pencil size={16} strokeWidth={2} />
                    </button>

                    <button
                        type="button"
                        className="icon-button delete-button"
                        onClick={() => setPendingDeleteMethod(method)}
                        aria-label={t("paymentMethods.delete")}
                        title={t("paymentMethods.delete")}
                    >
                        <Trash2 size={16} strokeWidth={2} />
                    </button>

                    <button
                        type="button"
                        className={`payment-method-toggle-button ${
                            method.is_active ? "deactivate" : "activate"
                        }`}
                        onClick={() => handleToggle(method)}
                    >
                        {method.is_active
                            ? t("paymentMethods.deactivate")
                            : t("paymentMethods.activate")}
                    </button>
                </div>
                )}
            </div>
        ))
    )}
</div>

                            </>
                        )}
                    </div>
                </section>
            </main>
            <ConfirmModal
                isOpen={Boolean(pendingDeleteMethod)}
                title={t("paymentMethods.delete")}
                message={t("paymentMethods.confirmDelete")}
                confirmLabel={t("common.delete")}
                cancelLabel={t("common.cancel")}
                busy={deleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setPendingDeleteMethod(null)}
            />
        </div>
    );
}

export default PaymentMethods;
