
import {
    Download,
    FileText,
    Plus,
    Pencil,
    Repeat,
    Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "../styles/transactions.css";
import Header from "../components/layout/Header";
import CustomSelect from "../components/common/CustomSelect";
import CustomDatePicker from "../components/common/CustomDatePicker";
import SummaryCards from "../components/dashboard/SummaryCards";
import CurrencyBreakdown from "../components/common/CurrencyBreakdown";
import MonthlyReportModal from "../components/transactions/MonthlyReportModal";
import { exportTransactionsToCsv } from "../utils/exportCsv";
import {
    formatCategoryLabel,
    formatPaymentMethodLabel,
} from "../utils/entityLabels";
import useLanguage from "../hooks/useLanguage";
import useCurrency from "../hooks/useCurrency";
import {
    getTransactions,
    getCategories,
    getPaymentMethods,
    createTransaction,
    updateTransaction,
    deleteTransaction,
} from "../services/api";

const getLocalToday = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

function Transactions({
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
        getRateToVnd,
        formatWithConversion,
    } = useCurrency();
    // State
    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const transactionFormRef = useRef(null);

    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedType, setSelectedType] = useState("all");
    const [selectedCurrency, setSelectedCurrency] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [quickRange, setQuickRange] = useState("all");
    const [showReportModal, setShowReportModal] = useState(false);

    const applyQuickDateRange = (preset) => {
        setQuickRange(preset);
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const toYmd = (d) =>
            `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

        if (preset === "all") {
            setStartDate("");
            setEndDate("");
        } else if (preset === "today") {
            const today = toYmd(now);
            setStartDate(today);
            setEndDate(today);
        } else if (preset === "last7") {
            const start = new Date(now);
            start.setDate(start.getDate() - 6);
            setStartDate(toYmd(start));
            setEndDate(toYmd(now));
        } else if (preset === "thisMonth") {
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            setStartDate(toYmd(start));
            setEndDate(toYmd(now));
        } else if (preset === "lastMonth") {
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            setStartDate(toYmd(start));
            setEndDate(toYmd(end));
        }
    };

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // Add Transaction Form State
    const [showForm, setShowForm] = useState(false);
    const [editingTransactionId, setEditingTransactionId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingTransaction, setDeletingTransaction] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        type: "expense",
        categoryId: "",
        paymentMethodId: "",
        amount: "",
        originalCurrency: activeDisplayCurrency || "VND",
        transactionDate: getLocalToday(),
        description: "",
    });

    // Load transactions, categories and payment methods
    useEffect(() => {
        let cancelled = false;

        const fetchData = async () => {
            setLoading(true);
            setError("");

            try {
                const [
                    transactionResponse,
                    categoryResponse,
                    paymentMethodResponse,
                ] = await Promise.all([
                    getTransactions(),
                    getCategories(),
                    getPaymentMethods(),
                ]);

                if (!cancelled) {
                    setTransactions(
                        transactionResponse.data.transactions || []
                    );

                    setCategories(
                        categoryResponse.data || []
                    );

                    setPaymentMethods(
                        paymentMethodResponse.data || []
                    );
                }
            } catch (error) {
                if (!cancelled) {
                    setError(
                        error.message ||
                        t("transactions.loadFailed")
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchData();
        return () => {
            cancelled = true;
        };
    }, [retryCount,t]);

    // Retry loading transactions
    const handleRetry = () => {
        setRetryCount((count) => count + 1);
    };

    useEffect(() => {
        const handleTourAction = (event) => {
            const action = event.detail?.action;
            if (action === "tx:open-form") {
                setEditingTransactionId(null);
                setFormError("");
                setShowForm(true);
            } else if (action === "tx:close-form" || action === "tour:cleanup") {
                setShowForm(false);
            }
        };
        window.addEventListener("devo-tour-action", handleTourAction);
        return () =>
            window.removeEventListener("devo-tour-action", handleTourAction);
    }, []);

    // Open Add Transaction Form
    const handleOpenForm = () => {
        setFormError("");
        setEditingTransactionId(null);
        setFormData({
            type: "expense",
            categoryId: "",
            paymentMethodId: "",
            amount: "",
            originalCurrency:
                activeDisplayCurrency || enabledCurrencies[0] || "VND",
            transactionDate: getLocalToday(),
            description: "",
        });
        setShowForm(true);
        setTimeout(() => {
            transactionFormRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }, 80);
    };
    const handleEditTransaction = (transaction) => {
    setEditingTransactionId(transaction.transactions_id);
    setFormData({
        type: transaction.type,
        categoryId: transaction.category_id,
        paymentMethodId: transaction.payment_method_id || "",
        amount: transaction.original_amount ?? transaction.amount,
        originalCurrency: transaction.original_currency || "VND",
        transactionDate: transaction.transaction_date.split("T")[0],
        description: transaction.description || "",
    });

    setShowForm(true);
    setTimeout(() => {
        transactionFormRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }, 100);
};
// Open Delete Confirmation Modal
const handleDeleteTransaction = (transaction) => {
    setDeletingTransaction(transaction);
    setShowDeleteModal(true);
};

// Confirm Delete Transaction
const handleConfirmDelete = async () => {
    if (!deletingTransaction || deleting) {
        return;
    }

    setDeleting(true);
    setError("");

    try {
        await deleteTransaction(
            deletingTransaction.transactions_id
        );

        setShowDeleteModal(false);
        setDeletingTransaction(null);
        setRetryCount((count) => count + 1);
    } catch (error) {
        setError(error.message || t("transactions.deleteFailed"));
    } finally {
        setDeleting(false);
    }
};

// Cancel Delete
const handleCancelDelete = () => {
    if (deleting) {
        return;
    }
    setShowDeleteModal(false);
    setDeletingTransaction(null);
};
    // Close Add Transaction Form
    const handleCloseForm = () => {
        setFormError("");
        setShowForm(false);
        setEditingTransactionId(null);
        setFormData({
            type: "expense",
            categoryId: "",
            paymentMethodId: "",
            amount: "",
            originalCurrency: activeDisplayCurrency || "VND",
            transactionDate: getLocalToday(),
            description: "",
        });
    };

    // Create a new transaction
    const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const chosenCurrency =
        enabledCurrencies.length > 1
            ? formData.originalCurrency || enabledCurrencies[0]
            : enabledCurrencies[0] || "VND";
    const originalAmount = Number(formData.amount);
    const exchangeRate = getRateToVnd(chosenCurrency);
    const baseAmountVnd = convertToVnd(originalAmount, chosenCurrency);

    const transactionData = {
        type: formData.type,
        categoryId: formData.categoryId,
        paymentMethodId: formData.paymentMethodId || null,
        amount: baseAmountVnd,
        originalCurrency: chosenCurrency,
        originalAmount,
        exchangeRate,
        transactionDate: formData.transactionDate,
        description: formData.description.trim() || null,
    };

    try {
        if (editingTransactionId) {
            await updateTransaction(
                editingTransactionId,
                transactionData
            );
        } else {
            await createTransaction(transactionData);
        }

        setShowForm(false);
        setEditingTransactionId(null);

        setFormData({
            type: "expense",
            categoryId: "",
            paymentMethodId: "",
            amount: "",
            originalCurrency: activeDisplayCurrency || "VND",
            transactionDate: getLocalToday(),
            description: "",
        });

        setRetryCount((count) => count + 1);
    } catch (error) {
        setFormError(error.message || t("transactions.saveFailed"));
    }
};

    // Calculate transaction summary
    const totalIncome = transactions.reduce(
        (total, transaction) => {
            return transaction.type === "income"
                ? total + Number(transaction.amount)
                : total;
        },
        0
    );

    const totalExpenses = transactions.reduce(
        (total, transaction) => {
            return transaction.type === "expense"
                ? total + Number(transaction.amount)
                : total;
        },
        0
    );

    const netBalance = totalIncome - totalExpenses;

    // Filter transactions
    const filteredTransactions = transactions.filter((transaction) => {
        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category_id === selectedCategory;

        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        const txCurrency = transaction.original_currency || "VND";
        const matchesCurrency =
            selectedCurrency === "all" || txCurrency === selectedCurrency;

        const matchesSearch =
            (transaction.description || "")
                .toLowerCase()
                .includes(searchTerm.trim().toLowerCase());

        const matchesStartDate =
            !startDate ||
            transaction.transaction_date >= startDate;

        const matchesEndDate =
            !endDate ||
            transaction.transaction_date <= endDate;

        return (
            matchesCategory &&
            matchesType &&
            matchesCurrency &&
            matchesSearch &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    const currencyBreakdown = Object.values(
        filteredTransactions.reduce((acc, tx) => {
            const code = tx.original_currency || "VND";
            const origAmt = Number(tx.original_amount ?? tx.amount) || 0;
            if (!acc[code]) {
                acc[code] = {
                    currency: code,
                    total_income: 0,
                    total_expenses: 0,
                    net_balance: 0,
                    count: 0,
                };
            }
            acc[code].count += 1;
            if (tx.type === "income") {
                acc[code].total_income += origAmt;
            } else {
                acc[code].total_expenses += origAmt;
            }
            acc[code].net_balance =
                acc[code].total_income - acc[code].total_expenses;
            return acc;
        }, {})
    );

    const availableFilterCurrencies = Array.from(
        new Set([
            ...enabledCurrencies,
            ...transactions.map((tx) => tx.original_currency || "VND"),
        ])
    );
    return (
        <div className="dashboard-layout">
            <main className="dashboard-main">
                <Header
                    title={t("transactions.title")}
                    subtitle={t("transactions.subtitle")}
                    user={user}
                    isSidebarOpen={isSidebarOpen}
                    onToggleSidebar={onToggleSidebar}
                    onNavigate={onNavigate}
                    onLogout={onLogout}
                />

                <div className="dashboard-content">
                    {loading && (
                        <div className="dashboard-message">
                            <div className="loading-spinner" />
                            <p>{t("transactions.loading")}</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="dashboard-error">
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={handleRetry}
                            >
                                {t("transactions.retry")}
                            </button>
                        </div>
                    )}

                    {!loading && !error && (
                        <>
                            <div data-tour="tx-summary">
                                <SummaryCards
                                    summary={{
                                        total_income: totalIncome,
                                        total_expenses: totalExpenses,
                                        net_balance: netBalance,
                                    }}
                                    currencyBreakdown={currencyBreakdown}
                                />
                            </div>

                            <CurrencyBreakdown breakdown={currencyBreakdown} />

                            <section className="transactions-content">
                                {/* Transactions Header */}
                                <div className="transactions-header">
                                    <h2>{t("transactions.allTransactions")}</h2>

                                    <div className="transactions-header-actions">
                                        <div
                                            data-tour="tx-export"
                                            style={{ display: "inline-flex", gap: "8px", flexWrap: "wrap" }}
                                        >
                                            <button
                                                type="button"
                                                className="export-csv-button"
                                                disabled={filteredTransactions.length === 0}
                                                onClick={() => setShowReportModal(true)}
                                            >
                                                <FileText size={16} strokeWidth={2} />
                                                {t("transactions.printReport")}
                                            </button>

                                            <button
                                                type="button"
                                                className="export-csv-button"
                                                disabled={filteredTransactions.length === 0}
                                                onClick={() =>
                                                    exportTransactionsToCsv({
                                                        transactions: filteredTransactions,
                                                        categories,
                                                        paymentMethods,
                                                    })
                                                }
                                            >
                                                <Download size={16} strokeWidth={2} />
                                                {t("transactions.exportCsv")}
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="add-transaction-button"
                                            data-tour="tx-add-btn"
                                            onClick={handleOpenForm}
                                        >
                                            <Plus size={18} strokeWidth={2} />{t("transactions.addTransaction")}
                                        </button>
                                    </div>
                                </div>

                                {/* Add Transaction Form */}
                                {showForm && (
                                    <div className="transaction-form-container" ref={transactionFormRef} >
                                        <div className="transaction-form-header">
                                            <h3>{editingTransactionId
                                                    ? t("transactions.editTransaction")
                                                    : t("transactions.addNewTransaction")}
                                            </h3>

                                            <button
                                                type="button"
                                                onClick={handleCloseForm}
                                            >
                                                {t("transactions.cancel")}
                                            </button>
                                        </div>

                                        {formError && (
                                            <div className="dashboard-error" role="alert" style={{ marginBottom: 14 }}>
                                                <p>{formError}</p>
                                            </div>
                                        )}

                                        <form
                                            className="transaction-form"
                                            onSubmit={handleSubmit}
                                        >
                                            {/* Transaction Type - Row 1, Column 1 */}
                                            <div className="form-group" data-tour="tx-form-type">
                                                <label htmlFor="transaction-type">
                                                    {t("transactions.transactionType")}
                                                </label>

                                                <CustomSelect
                                                    id="transaction-type"
                                                    value={formData.type}
                                                    onChange={(event) =>
                                                        setFormData({
                                                            ...formData,
                                                            type: event.target.value,
                                                            categoryId: "",
                                                        })
                                                    }
                                                >
                                                    <option value="expense">
                                                        {t("transactions.expense")}
                                                    </option>

                                                    <option value="income">
                                                        {t("transactions.income")}
                                                    </option>
                                                </CustomSelect>
                                            </div>

                                            {/* Category - Row 2, Column 1 */}
                                            <div className="form-group" data-tour="tx-form-category">
                                                <label htmlFor="transaction-category">
                                                    {t("transactions.category")}

                                                </label>

                                                <CustomSelect
                                                    id="transaction-category"
                                                    value={formData.categoryId}
                                                    onChange={(event) =>
                                                        setFormData({
                                                            ...formData,
                                                            categoryId: event.target.value,
                                                        })
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        {t("transactions.selectCategory")}
                                                    </option>

                                                    {categories
                                                        .filter(
                                                            (category) =>
                                                                category.type === formData.type
                                                        )
                                                        .map((category) => (
                                                            <option
                                                                key={category.category_id}
                                                                value={category.category_id}
                                                            >
                                                                {category.icon
                                                                    ? `${category.icon} ${category.name}`
                                                                    : category.name}
                                                            </option>
                                                        ))}
                                                </CustomSelect>
                                            </div>

                                            {/* Payment Method - Row 1, Column 2 */}
                                            <div className="form-group" data-tour="tx-form-payment">
                                                <label htmlFor="transaction-payment-method">
                                                    {t("transactions.selectPaymentMethod")}
                                                </label>

                                                <CustomSelect
                                                    id="transaction-payment-method"
                                                    value={formData.paymentMethodId}
                                                    onChange={(event) =>
                                                        setFormData({
                                                            ...formData,
                                                            paymentMethodId: event.target.value,
                                                        })
                                                    }
                                                >
                                                    <option value="">
                                                        {t("transactions.selectPaymentMethod")}
                                                    </option>

                                                    {paymentMethods.map((method) => {
                                                        const typeKey =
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
                                                                        : method.type === "cash"
                                                                          ? "paymentMethods.cash"
                                                                          : null;
                                                        const prefix = method.icon ? `${method.icon} ` : "";
                                                        const suffix = typeKey ? ` (${t(typeKey)})` : "";
                                                        return (
                                                            <option
                                                                key={method.payment_method_id}
                                                                value={method.payment_method_id}
                                                            >
                                                                {`${prefix}${method.name}${suffix}`}
                                                            </option>
                                                        );
                                                    })}
                                                </CustomSelect>
                                            </div>

                                            {/* Amount - Row 2, Column 2 */}
                                            <div className="form-group" data-tour="tx-form-amount">
                                                <label htmlFor="transaction-amount">
                                                    {t("transactions.amount")}
                                                    {enabledCurrencies.length <= 1
                                                        ? ` (${enabledCurrencies[0] || "VND"})`
                                                        : ""}
                                                </label>

                                                <div className="transaction-amount-input-row">
                                                    <input
                                                        id="transaction-amount"
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        placeholder={t("transactions.enterAmount")}
                                                        value={formData.amount}
                                                        onChange={(event) =>
                                                            setFormData({
                                                                ...formData,
                                                                amount: event.target.value,
                                                            })
                                                        }
                                                        required
                                                    />
                                                    {enabledCurrencies.length > 1 && (
                                                        <CustomSelect
                                                            id="transaction-currency"
                                                            className="transaction-currency-select"
                                                            value={formData.originalCurrency}
                                                            onChange={(event) =>
                                                                setFormData({
                                                                    ...formData,
                                                                    originalCurrency: event.target.value,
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

                                            {/* Date - Row 3, Column 1 */}
                                            <div className="form-group" data-tour="tx-form-date">
                                                <label htmlFor="transaction-date">
                                                    {t("transactions.date")}
                                                </label>

                                                <CustomDatePicker
                                                    id="transaction-date"
                                                    value={formData.transactionDate}
                                                    required
                                                    onChange={(event) =>
                                                        setFormData({
                                                            ...formData,
                                                            transactionDate: event.target.value,
                                                        })
                                                    }
                                                />
                                            </div>

                                            {/* Description - Row 3, Column 2 */}
                                            <div className="form-group" data-tour="tx-form-desc">
                                                <label htmlFor="transaction-description">
                                                    {t("transactions.description")}
                                                </label>

                                                <textarea
                                                    id="transaction-description"
                                                    placeholder={t("transactions.enterDescription")}
                                                    rows="3"
                                                    maxLength="1000"
                                                    value={formData.description}
                                                    onChange={(event) =>
                                                        setFormData({
                                                            ...formData,
                                                            description: event.target.value,
                                                        })
                                                    }
                                                />
                                            </div>

                                            {/* Form Actions */}
                                            <div className="transaction-form-actions">
                                                <button
                                                    type="button"
                                                    className="cancel-transaction-button"
                                                    onClick={handleCloseForm}
                                                >
                                                    {t("transactions.cancel")}
                                                </button>

                                                <button
                                                    type="submit"
                                                    className="save-transaction-button"
                                                    data-tour="tx-form-save"
                                                >
                                                    {editingTransactionId
                                                        ? t("transactions.updateTransaction")
                                                        : t("transactions.saveTransaction")}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                <div data-tour="tx-filters">
                                {/* Quick Date Filter Chips */}
                                <div className="transaction-quick-ranges">
                                    {[
                                        { id: "all", label: t("transactions.quickAll") },
                                        { id: "today", label: t("transactions.quickToday") },
                                        { id: "last7", label: t("transactions.quickLast7") },
                                        { id: "thisMonth", label: t("transactions.quickThisMonth") },
                                        { id: "lastMonth", label: t("transactions.quickLastMonth") },
                                    ].map((chip) => (
                                        <button
                                            key={chip.id}
                                            type="button"
                                            className={`quick-range-chip ${
                                                quickRange === chip.id ? "active" : ""
                                            }`}
                                            onClick={() => applyQuickDateRange(chip.id)}
                                        >
                                            {chip.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Transaction Filters */}
                                <div className="transactions-filters">
                                    {/* Search */}
                                    <input
                                        type="text"
                                        className="transaction-filter-select"
                                        placeholder={t("transactions.search")}
                                        value={searchTerm}
                                        onChange={(event) =>
                                            setSearchTerm(event.target.value)
                                        }
                                    />

                                    {/* Start Date Filter */}
                                    <CustomDatePicker
                                        className="transaction-filter-select"
                                        value={startDate}
                                        placeholder={t("dashboard.from", "From")}
                                        onChange={(event) =>
                                            setStartDate(event.target.value)
                                        }
                                    />

                                    {/* End Date Filter */}
                                    <CustomDatePicker
                                        className="transaction-filter-select"
                                        value={endDate}
                                        min={startDate || undefined}
                                        placeholder={t("dashboard.to", "To")}
                                        onChange={(event) =>
                                            setEndDate(event.target.value)
                                        }
                                    />

                                    {/* Transaction Type Filter */}
                                    <CustomSelect
                                        className="transaction-filter-select"
                                        value={selectedType}
                                        onChange={(event) =>
                                            setSelectedType(event.target.value)
                                        }
                                    >
                                        <option value="all">{t("transactions.allTypes")}</option>
                                        <option value="income">{t("transactions.income")}</option>
                                        <option value="expense">{t("transactions.expense")}</option>
                                    </CustomSelect>

                                    {/* Currency Filter (shown when multiple currencies are active) */}
                                    {availableFilterCurrencies.length > 1 && (
                                        <CustomSelect
                                            className="transaction-filter-select"
                                            value={selectedCurrency}
                                            onChange={(event) =>
                                                setSelectedCurrency(event.target.value)
                                            }
                                        >
                                            <option value="all">
                                                {t("transactions.allCurrencies")}
                                            </option>
                                            {availableFilterCurrencies.map((code) => (
                                                <option key={code} value={code}>
                                                    {code}
                                                </option>
                                            ))}
                                        </CustomSelect>
                                    )}

                                    {/* Category Filter */}
                                    <CustomSelect
                                        className="transaction-filter-select"
                                        value={selectedCategory}
                                        onChange={(event) =>
                                            setSelectedCategory(event.target.value)
                                        }
                                    >
                                        <option value="all">
                                            {t("transactions.allCategories")}
                                        </option>

                                        {categories.map((category) => (
                                            <option
                                                key={category.category_id}
                                                value={category.category_id}
                                            >
                                                {category.icon
                                                    ? `${category.icon} ${category.name}`
                                                    : category.name}
                                            </option>
                                        ))}
                                    </CustomSelect>
                                </div>
                                </div>

                                {/* Transactions Table */}
                                <div className="transactions-table-container">
                                    <table className="transactions-table">
                                        <thead>
    <tr>
        <th></th>
        <th>{t("transactions.date")}</th>
        <th>{t("transactions.description")}</th>
        <th>{t("transactions.category")}</th>
        <th>{t("transactions.transactionType")}</th>
        <th>{t("transactions.amount")}</th>
    </tr>
</thead>

                                        <tbody>
                                            {filteredTransactions.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan="6"
                                                        className="transactions-empty"
                                                    >
                                                        <div>
                                                            <p>{t("transactions.noTransactions")}</p>

                                                            <span>
                                                                {t("transactions.filterHint")}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredTransactions.map((transaction) => {
                                                    const category = categories.find(
                                                        (item) =>
                                                            item.category_id === transaction.category_id
                                                    );
                                                    const paymentMethod = paymentMethods.find(
                                                        (item) =>
                                                            item.payment_method_id === transaction.payment_method_id
                                                    );
                                                    const paymentLabel = formatPaymentMethodLabel(
                                                        paymentMethod?.name || transaction.payment_method_name,
                                                        paymentMethod?.type || transaction.payment_method_type,
                                                        paymentMethod?.icon || transaction.payment_method_icon,
                                                        t
                                                    );

                                                    return (
                                                        <tr key={transaction.transactions_id}>
                                                            <td className="transaction-actions" data-label={t("common.actions")}>
                                                                {transaction.recurring_id ? (
                                                                    <span className="transaction-recurring-badge">
                                                                        <Repeat size={13} strokeWidth={2} aria-hidden="true" />
                                                                        {t("transactions.recurringBadge")}
                                                                    </span>
                                                                ) : (
                                                                    <div className="transaction-actions-group">
                                                                        <button
                                                                            type="button"
                                                                            className="transaction-icon-button edit-icon-button"
                                                                            onClick={() => handleEditTransaction(transaction)}
                                                                            title={t("transactions.edit")}
                                                                            aria-label={t("transactions.edit")}>
                                                                                <Pencil size={16} strokeWidth={2} />
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="transaction-icon-button delete-icon-button"
                                                                            onClick={() => handleDeleteTransaction(transaction)}
                                                                            title={t("transactions.delete")}
                                                                            aria-label={t("transactions.delete")}>
                                                                                <Trash2 size={16} strokeWidth={2} />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td data-label={t("transactions.date")}>{new Date(transaction.transaction_date).toLocaleDateString("en-GB")}</td>
                                                            <td data-label={t("transactions.description")}>
                                                                <div className="transaction-description">
                                                                    <strong>{transaction.description || "-"}</strong>
                                                                    {paymentLabel && <span>{paymentLabel}</span>}
                                                                </div>
                                                            </td>
                                                            <td data-label={t("transactions.category")}>
                                                                {formatCategoryLabel(
                                                                    category?.name || transaction.category_name,
                                                                    category?.icon || transaction.category_icon,
                                                                    t("transactions.unknown")
                                                                )}
                                                            </td>
                                                            <td data-label={t("transactions.transactionType")}>
                                                                {transaction.type === "income"
                                                                    ? t("transactions.income")
                                                                    : t("transactions.expense")}
                                                            </td>
                                                            <td data-label={t("transactions.amount")}>
                                                                {formatWithConversion(
                                                                    transaction.original_amount ?? transaction.amount,
                                                                    transaction.original_currency || "VND",
                                                                    transaction.amount
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                {/* Delete Confirmation Modal */}
{showDeleteModal && (
    <div className="delete-modal-overlay">
        <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
        >
            <div className="delete-modal-icon">
                <Trash2 size={24} strokeWidth={2} />
            </div>

            <h3 id="delete-modal-title">
                {t("transactions.deleteTitle")}
            </h3>

            <p>
                {t("transactions.deleteConfirmation")}
            </p>

            <div className="delete-modal-actions">
                <button
                    type="button"
                    className="cancel-delete-button"
                    onClick={handleCancelDelete}
                    disabled={deleting}
                >
                    {t("transactions.cancel")}
                </button>

                <button
                    type="button"
                    className="confirm-delete-button"
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                >
                    {deleting
    ? t("transactions.deleting")
    : t("transactions.delete")}
                </button>
            </div>
        </div>
    </div>
)}
                            </section>
                        </>
                    )}
                </div>
            </main>
            <MonthlyReportModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                transactions={filteredTransactions}
                categories={categories}
                startDate={startDate}
                endDate={endDate}
            />
        </div>
    );
}

export default Transactions;
