import { supabase } from "./supabase";

const getAuthUserId = async () => {
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        const authError = new Error("Not authenticated.");
        authError.status = 401;
        throw authError;
    }

    return user.id;
};

const throwSupabaseError = (error, fallbackMessage) => {
    const err = new Error(error?.message || fallbackMessage);
    err.status = error?.status || 400;
    throw err;
};

const toNum = (val) => {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
};

const toUuidOrNull = (val) => {
    const s = String(val ?? "").trim();
    return s.length > 0 ? s : null;
};

const toDateOrNull = (val) => {
    const s = String(val ?? "").trim();
    return s.length > 0 ? s : null;
};

const getMonthRange = (monthStr) => {
    const [year, month] = monthStr.slice(0, 7).split("-").map(Number);
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    return { startDate, endDate, budgetMonth: startDate };
};

const PAGE_SIZE = 1000;

const fetchAllRows = async (buildQuery, fallbackMessage) => {
    const allRows = [];
    let from = 0;

    while (true) {
        const { data, error } = await buildQuery().range(
            from,
            from + PAGE_SIZE - 1
        );
        if (error) throwSupabaseError(error, fallbackMessage);
        const batch = data || [];
        allRows.push(...batch);
        if (batch.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
    }

    return allRows;
};

// ========================================
// DASHBOARD API
// ========================================
export const getDashboardOverview = async (startDate, endDate) => {
    const userId = await getAuthUserId();

    const rows = await fetchAllRows(
        () =>
            supabase
                .from("transactions")
                .select(
                    "*, categories(name, color, icon), payment_methods(*)"
                )
                .eq("user_id", userId)
                .is("deleted_at", null)
                .gte("transaction_date", startDate)
                .lte("transaction_date", endDate)
                .order("transaction_date", { ascending: false })
                .order("created_at", { ascending: false }),
        "Failed to load dashboard overview."
    );

    let totalIncome = 0;
    let totalExpenses = 0;
    const trendMap = new Map();
    const categoryMap = new Map();
    const incomeCategoryMap = new Map();
    const paymentMethodMap = new Map();
    const incomePaymentMethodMap = new Map();
    const currencyMap = new Map();

    for (const row of rows || []) {
        const amt = toNum(row.amount);
        const origCurrency = row.original_currency || "VND";
        const origAmt = toNum(row.original_amount ?? row.amount);
        const dateKey = String(row.transaction_date).slice(0, 10);

        if (!currencyMap.has(origCurrency)) {
            currencyMap.set(origCurrency, {
                currency: origCurrency,
                total_income: 0,
                total_expenses: 0,
                net_balance: 0,
                count: 0,
            });
        }
        const currEntry = currencyMap.get(origCurrency);
        currEntry.count += 1;
        if (row.type === "income") {
            currEntry.total_income += origAmt;
        } else {
            currEntry.total_expenses += origAmt;
        }
        currEntry.net_balance = currEntry.total_income - currEntry.total_expenses;

        if (!trendMap.has(dateKey)) {
            trendMap.set(dateKey, {
                transaction_date: dateKey,
                income: 0,
                expenses: 0,
            });
        }
        const dayEntry = trendMap.get(dateKey);

        if (row.type === "income") {
            totalIncome += amt;
            dayEntry.income += amt;

            const incCatId = row.category_id;
            if (!incomeCategoryMap.has(incCatId)) {
                incomeCategoryMap.set(incCatId, {
                    category_id: incCatId,
                    category_name: row.categories?.name || "Unknown",
                    category_color: row.categories?.color || "#10B981",
                    category_icon: row.categories?.icon || null,
                    total_amount: 0,
                    currency_totals: {},
                });
            }
            const incCatEntry = incomeCategoryMap.get(incCatId);
            incCatEntry.total_amount += amt;
            incCatEntry.currency_totals[origCurrency] =
                (incCatEntry.currency_totals[origCurrency] || 0) + origAmt;

            const incPmKey = row.payment_method_id || "unspecified";
            if (!incomePaymentMethodMap.has(incPmKey)) {
                incomePaymentMethodMap.set(incPmKey, {
                    payment_method_id: incPmKey,
                    payment_method_name: row.payment_methods?.name || null,
                    payment_method_type: row.payment_methods?.type || null,
                    payment_method_icon: row.payment_methods?.icon || null,
                    payment_method_color: row.payment_methods?.color || null,
                    total_amount: 0,
                    count: 0,
                    currency_totals: {},
                });
            }
            const incPmEntry = incomePaymentMethodMap.get(incPmKey);
            incPmEntry.total_amount += amt;
            incPmEntry.count += 1;
            incPmEntry.currency_totals[origCurrency] =
                (incPmEntry.currency_totals[origCurrency] || 0) + origAmt;
        } else {
            totalExpenses += amt;
            dayEntry.expenses += amt;

            const catId = row.category_id;
            if (!categoryMap.has(catId)) {
                categoryMap.set(catId, {
                    category_id: catId,
                    category_name: row.categories?.name || "Unknown",
                    category_color: row.categories?.color || "#64748b",
                    category_icon: row.categories?.icon || null,
                    total_amount: 0,
                    currency_totals: {},
                });
            }
            const expCatEntry = categoryMap.get(catId);
            expCatEntry.total_amount += amt;
            expCatEntry.currency_totals[origCurrency] =
                (expCatEntry.currency_totals[origCurrency] || 0) + origAmt;

            const pmKey = row.payment_method_id || "unspecified";
            if (!paymentMethodMap.has(pmKey)) {
                paymentMethodMap.set(pmKey, {
                    payment_method_id: pmKey,
                    payment_method_name: row.payment_methods?.name || null,
                    payment_method_type: row.payment_methods?.type || null,
                    payment_method_icon: row.payment_methods?.icon || null,
                    payment_method_color: row.payment_methods?.color || null,
                    total_amount: 0,
                    count: 0,
                    currency_totals: {},
                });
            }
            const pmEntry = paymentMethodMap.get(pmKey);
            pmEntry.total_amount += amt;
            pmEntry.count += 1;
            pmEntry.currency_totals[origCurrency] =
                (pmEntry.currency_totals[origCurrency] || 0) + origAmt;
        }
    }

    const incomeExpenseTrend = Array.from(trendMap.values()).sort((a, b) =>
        a.transaction_date.localeCompare(b.transaction_date)
    );

    const expenseByCategory = Array.from(categoryMap.values()).sort(
        (a, b) => b.total_amount - a.total_amount
    );

    const incomeByCategory = Array.from(incomeCategoryMap.values()).sort(
        (a, b) => b.total_amount - a.total_amount
    );

    const expenseByPaymentMethod = Array.from(paymentMethodMap.values()).sort(
        (a, b) => b.total_amount - a.total_amount
    );

    const incomeByPaymentMethod = Array.from(
        incomePaymentMethodMap.values()
    ).sort((a, b) => b.total_amount - a.total_amount);

    const recentTransactions = (rows || []).slice(0, 10).map((row) => ({
        transactions_id: row.transactions_id,
        category_id: row.category_id,
        category_name: row.categories?.name || "",
        category_color: row.categories?.color || null,
        category_icon: row.categories?.icon || null,
        payment_method_id: row.payment_method_id,
        payment_method_name: row.payment_methods?.name || null,
        payment_method_type: row.payment_methods?.type || null,
        payment_method_icon: row.payment_methods?.icon || null,
        type: row.type,
        amount: row.amount,
        original_currency: row.original_currency || "VND",
        original_amount: row.original_amount ?? row.amount,
        exchange_rate: row.exchange_rate ?? 1,
        description: row.description,
        transaction_date: row.transaction_date,
        created_at: row.created_at,
    }));

    return {
        success: true,
        data: {
            period: { startDate, endDate },
            summary: {
                total_income: totalIncome.toFixed(2),
                total_expenses: totalExpenses.toFixed(2),
                net_balance: (totalIncome - totalExpenses).toFixed(2),
            },
            incomeExpenseTrend,
            expenseByCategory,
            incomeByCategory,
            expenseByPaymentMethod,
            incomeByPaymentMethod,
            recentTransactions,
            currencyBreakdown: Array.from(currencyMap.values()),
        },
    };
};

// ========================================
// TRANSACTION APIs
// ========================================
const mapTransactionRow = (row) => ({
    ...row,
    category_name: row.categories?.name || "",
    category_color: row.categories?.color || null,
    category_icon: row.categories?.icon || null,
    payment_method_name: row.payment_methods?.name || null,
    payment_method_type: row.payment_methods?.type || null,
    payment_method_icon: row.payment_methods?.icon || null,
});

export const getTransactions = async () => {
    const userId = await getAuthUserId();
    const data = await fetchAllRows(
        () =>
            supabase
                .from("transactions")
                .select(
                    "*, categories(name, color, icon), payment_methods(*)"
                )
                .eq("user_id", userId)
                .is("deleted_at", null)
                .order("transaction_date", { ascending: false })
                .order("created_at", { ascending: false }),
        "Failed to load transactions."
    );
    return {
        success: true,
        data: { transactions: data.map(mapTransactionRow) },
    };
};

export const getTransactionById = async (transactionId) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("transactions")
        .select(
            "*, categories(name, color, icon), payment_methods(name, type)"
        )
        .eq("user_id", userId)
        .eq("transactions_id", transactionId)
        .is("deleted_at", null)
        .single();

    if (error) throwSupabaseError(error, "Transaction not found.");
    return { success: true, data: mapTransactionRow(data) };
};

const isMissingColumnError = (error) => {
    const msg = String(error?.message || "");
    return error?.code === "42703" || msg.includes("column") || msg.includes("schema cache");
};

const isCheckConstraintError = (error) => {
    const code = String(error?.code || "");
    const msg = String(error?.message || "").toLowerCase();
    return code === "23514" || msg.includes("check constraint");
};

export const createTransaction = async (transactionData) => {
    const userId = await getAuthUserId();
    const categoryId = toUuidOrNull(
        transactionData.category_id ?? transactionData.categoryId
    );
    if (!categoryId) {
        const err = new Error("Please select a category.");
        err.status = 400;
        throw err;
    }

    const basePayload = {
        user_id: userId,
        category_id: categoryId,
        payment_method_id: toUuidOrNull(
            transactionData.payment_method_id ??
                transactionData.paymentMethodId
        ),
        type: transactionData.type,
        amount: Number(transactionData.amount),
        description: transactionData.description || null,
        transaction_date:
            toDateOrNull(
                transactionData.transaction_date ??
                    transactionData.transactionDate
            ) || new Date().toISOString().slice(0, 10),
    };

    const fullPayload = {
        ...basePayload,
        original_currency:
            transactionData.original_currency ??
            transactionData.originalCurrency ??
            "VND",
        original_amount: Number(
            transactionData.original_amount ??
                transactionData.originalAmount ??
                transactionData.amount
        ),
        exchange_rate: Number(
            transactionData.exchange_rate ?? transactionData.exchangeRate ?? 1
        ),
    };

    let { data, error } = await supabase
        .from("transactions")
        .insert(fullPayload)
        .select("*")
        .single();

    if (error && (isMissingColumnError(error) || isCheckConstraintError(error))) {
        ({ data, error } = await supabase
            .from("transactions")
            .insert(basePayload)
            .select("*")
            .single());
    }

    if (error) throwSupabaseError(error, "Failed to create transaction.");
    return { success: true, data };
};

export const updateTransaction = async (transactionId, transactionData) => {
    const userId = await getAuthUserId();
    const updates = {
        updated_at: new Date().toISOString(),
    };
    if (
        transactionData.category_id !== undefined ||
        transactionData.categoryId !== undefined
    ) {
        const categoryId = toUuidOrNull(
            transactionData.category_id ?? transactionData.categoryId
        );
        if (!categoryId) {
            const err = new Error("Please select a category.");
            err.status = 400;
            throw err;
        }
        updates.category_id = categoryId;
    }
    if (
        transactionData.payment_method_id !== undefined ||
        transactionData.paymentMethodId !== undefined
    ) {
        updates.payment_method_id = toUuidOrNull(
            transactionData.payment_method_id ??
                transactionData.paymentMethodId
        );
    }
    if (transactionData.type !== undefined) updates.type = transactionData.type;
    if (transactionData.amount !== undefined)
        updates.amount = Number(transactionData.amount);
    if (
        transactionData.original_currency !== undefined ||
        transactionData.originalCurrency !== undefined
    ) {
        updates.original_currency =
            transactionData.original_currency ??
            transactionData.originalCurrency;
    }
    if (
        transactionData.original_amount !== undefined ||
        transactionData.originalAmount !== undefined
    ) {
        updates.original_amount = Number(
            transactionData.original_amount ?? transactionData.originalAmount
        );
    }
    if (
        transactionData.exchange_rate !== undefined ||
        transactionData.exchangeRate !== undefined
    ) {
        updates.exchange_rate = Number(
            transactionData.exchange_rate ?? transactionData.exchangeRate
        );
    }
    if (transactionData.description !== undefined)
        updates.description = transactionData.description || null;
    if (
        transactionData.transaction_date !== undefined ||
        transactionData.transactionDate !== undefined
    ) {
        updates.transaction_date =
            transactionData.transaction_date ?? transactionData.transactionDate;
    }

    let { data, error } = await supabase
        .from("transactions")
        .update(updates)
        .eq("user_id", userId)
        .eq("transactions_id", transactionId)
        .is("deleted_at", null)
        .select("*")
        .single();

    if (error && isMissingColumnError(error)) {
        const fallbackUpdates = { ...updates };
        delete fallbackUpdates.original_currency;
        delete fallbackUpdates.original_amount;
        delete fallbackUpdates.exchange_rate;
        ({ data, error } = await supabase
            .from("transactions")
            .update(fallbackUpdates)
            .eq("user_id", userId)
            .eq("transactions_id", transactionId)
            .is("deleted_at", null)
            .select("*")
            .single());
    }

    if (error) throwSupabaseError(error, "Failed to update transaction.");
    return { success: true, data };
};

export const deleteTransaction = async (transactionId) => {
    const userId = await getAuthUserId();
    const { error } = await supabase
        .from("transactions")
        .update({ deleted_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("transactions_id", transactionId);

    if (error) throwSupabaseError(error, "Failed to delete transaction.");
    return { success: true };
};

// ========================================
// CATEGORY APIs
// ========================================
export const getCategories = async (includeInactive = false) => {
    const userId = await getAuthUserId();
    let query = supabase
        .from("categories")
        .select("*")
        .eq("user_id", userId)
        .order("name", { ascending: true });

    if (!includeInactive) {
        query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) throwSupabaseError(error, "Failed to load categories.");
    return { success: true, data: data || [] };
};

export const createCategory = async (categoryData) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("categories")
        .insert({
            user_id: userId,
            name: String(categoryData.name || "").trim(),
            type: categoryData.type,
            color: categoryData.color || null,
            icon: categoryData.icon || null,
        })
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to create category.");
    return { success: true, data };
};

export const updateCategory = async (categoryId, categoryData) => {
    const userId = await getAuthUserId();
    const updates = {};
    if (categoryData.name !== undefined)
        updates.name = String(categoryData.name).trim();
    if (categoryData.type !== undefined) updates.type = categoryData.type;
    if (categoryData.color !== undefined) updates.color = categoryData.color;
    if (categoryData.icon !== undefined) updates.icon = categoryData.icon;

    const { data, error } = await supabase
        .from("categories")
        .update(updates)
        .eq("user_id", userId)
        .eq("category_id", categoryId)
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to update category.");
    return { success: true, data };
};

export const toggleCategory = async (categoryId, isActive) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("categories")
        .update({ is_active: Boolean(isActive) })
        .eq("user_id", userId)
        .eq("category_id", categoryId)
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to update category status.");
    return { success: true, data };
};

export const deleteCategory = async (categoryId) => {
    const userId = await getAuthUserId();

    // Remove dependent records owned by this user so category deletion always succeeds cleanly
    const { error: bcErr } = await supabase
        .from("budget_categories")
        .delete()
        .eq("user_id", userId)
        .eq("category_id", categoryId);
    if (bcErr) throwSupabaseError(bcErr, "Failed to clean up category budgets.");

    const { error: txErr } = await supabase
        .from("transactions")
        .delete()
        .eq("user_id", userId)
        .eq("category_id", categoryId);
    if (txErr) throwSupabaseError(txErr, "Failed to clean up category transactions.");

    const { error: recErr } = await supabase
        .from("recurring_transactions")
        .delete()
        .eq("user_id", userId)
        .eq("category_id", categoryId);
    if (recErr) throwSupabaseError(recErr, "Failed to clean up recurring rules.");

    const { error } = await supabase
        .from("categories")
        .delete()
        .eq("user_id", userId)
        .eq("category_id", categoryId);

    if (error) {
        throwSupabaseError(error, "Failed to delete category.");
    }
    return { success: true };
};

// ========================================
// PAYMENT METHOD APIs
// ========================================
export const getPaymentMethods = async (includeInactive = false) => {
    const userId = await getAuthUserId();
    let query = supabase
        .from("payment_methods")
        .select("*")
        .eq("user_id", userId)
        .order("name", { ascending: true });

    if (!includeInactive) {
        query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) throwSupabaseError(error, "Failed to load payment methods.");
    return { success: true, data: data || [] };
};

export const createPaymentMethod = async (paymentMethodData) => {
    const userId = await getAuthUserId();
    const basePayload = {
        user_id: userId,
        name: String(paymentMethodData.name || "").trim(),
        type: paymentMethodData.type,
    };
    const iconValue = String(paymentMethodData.icon || "").trim() || null;
    const colorValue = String(paymentMethodData.color || "").trim() || null;
    const payload = {
        ...basePayload,
        ...(iconValue ? { icon: iconValue } : {}),
        ...(colorValue ? { color: colorValue } : {}),
    };

    let { data, error } = await supabase
        .from("payment_methods")
        .insert(payload)
        .select("*")
        .single();

    if (error && (iconValue || colorValue) && (error.code === "42703" || error.code === "PGRST204")) {
        // Fallback if color column is not migrated yet (try keeping icon)
        if (iconValue && colorValue) {
            ({ data, error } = await supabase
                .from("payment_methods")
                .insert({ ...basePayload, icon: iconValue })
                .select("*")
                .single());
        }
        if (error && (error.code === "42703" || error.code === "PGRST204")) {
            ({ data, error } = await supabase
                .from("payment_methods")
                .insert(basePayload)
                .select("*")
                .single());
        }
    }

    if (error) throwSupabaseError(error, "Failed to create payment method.");
    return { success: true, data };
};

export const updatePaymentMethod = async (
    paymentMethodId,
    paymentMethodData
) => {
    const userId = await getAuthUserId();
    const baseUpdates = {};
    if (paymentMethodData.name !== undefined)
        baseUpdates.name = String(paymentMethodData.name).trim();
    if (paymentMethodData.type !== undefined)
        baseUpdates.type = paymentMethodData.type;

    const updates = { ...baseUpdates };
    const hasIconUpdate = paymentMethodData.icon !== undefined;
    const hasColorUpdate = paymentMethodData.color !== undefined;
    if (hasIconUpdate) {
        updates.icon = String(paymentMethodData.icon || "").trim() || null;
    }
    if (hasColorUpdate) {
        updates.color = String(paymentMethodData.color || "").trim() || null;
    }

    let { data, error } = await supabase
        .from("payment_methods")
        .update(updates)
        .eq("user_id", userId)
        .eq("payment_method_id", paymentMethodId)
        .select("*")
        .single();

    if (error && (hasIconUpdate || hasColorUpdate) && (error.code === "42703" || error.code === "PGRST204")) {
        if (hasIconUpdate && hasColorUpdate) {
            ({ data, error } = await supabase
                .from("payment_methods")
                .update({ ...baseUpdates, icon: updates.icon })
                .eq("user_id", userId)
                .eq("payment_method_id", paymentMethodId)
                .select("*")
                .single());
        }
        if (error && (error.code === "42703" || error.code === "PGRST204")) {
            ({ data, error } = await supabase
                .from("payment_methods")
                .update(baseUpdates)
                .eq("user_id", userId)
                .eq("payment_method_id", paymentMethodId)
                .select("*")
                .single());
        }
    }

    if (error) throwSupabaseError(error, "Failed to update payment method.");
    return { success: true, data };
};

export const togglePaymentMethod = async (paymentMethodId, isActive) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("payment_methods")
        .update({ is_active: Boolean(isActive) })
        .eq("user_id", userId)
        .eq("payment_method_id", paymentMethodId)
        .select("*")
        .single();

    if (error)
        throwSupabaseError(error, "Failed to update payment method status.");
    return { success: true, data };
};

// ========================================
// BUDGET APIs
// ========================================
export const getBudgetOverview = async (month) => {
    const userId = await getAuthUserId();
    const { startDate, endDate, budgetMonth } = getMonthRange(month);

    const { data: budget, error: budgetError } = await supabase
        .from("budgets")
        .select("*")
        .eq("user_id", userId)
        .eq("budget_month", budgetMonth)
        .maybeSingle();

    if (budgetError) throwSupabaseError(budgetError, "Failed to load budget.");

    if (!budget) {
        return {
            success: true,
            data: {
                month: budgetMonth,
                budget: null,
                categoryBudgets: [],
                categoryBudgetSummary: {
                    allocatedAmount: "0.00",
                    isExceeded: false,
                    exceededAmount: "0.00",
                },
            },
        };
    }

    const [{ data: catBudgets, error: cbError }, expenses] = await Promise.all([
        supabase
            .from("budget_categories")
            .select("*, categories(name, color, icon, is_active)")
            .eq("budget_id", budget.budget_id)
            .eq("user_id", userId),
        fetchAllRows(
            () =>
                supabase
                    .from("transactions")
                    .select("category_id, amount")
                    .eq("user_id", userId)
                    .eq("type", "expense")
                    .is("deleted_at", null)
                    .gte("transaction_date", startDate)
                    .lte("transaction_date", endDate),
            "Failed to load expenses."
        ),
    ]);

    if (cbError) throwSupabaseError(cbError, "Failed to load category budgets.");

    let totalSpent = 0;
    const spentByCategory = new Map();
    for (const tx of expenses || []) {
        const amt = toNum(tx.amount);
        totalSpent += amt;
        spentByCategory.set(
            tx.category_id,
            (spentByCategory.get(tx.category_id) || 0) + amt
        );
    }

    const totalAmount = toNum(budget.total_amount);
    const remainingAmount = totalAmount - totalSpent;
    let allocatedAmount = 0;

    const formattedCategoryBudgets = (catBudgets || []).map((item) => {
        const catBudget = toNum(item.amount);
        const catSpent = spentByCategory.get(item.category_id) || 0;
        allocatedAmount += catBudget;
        return {
            budgetCategoryId: item.budget_category_id,
            categoryId: item.category_id,
            categoryName: item.categories?.name || "",
            categoryColor: item.categories?.color || null,
            categoryIcon: item.categories?.icon || null,
            categoryIsActive: item.categories?.is_active ?? true,
            budgetAmount: catBudget.toFixed(2),
            totalSpent: catSpent.toFixed(2),
            remainingAmount: (catBudget - catSpent).toFixed(2),
        };
    });

    const exceededAmount = Math.max(allocatedAmount - totalAmount, 0);

    return {
        success: true,
        data: {
            month: budgetMonth,
            budget: {
                budgetId: budget.budget_id,
                totalAmount: totalAmount.toFixed(2),
                totalSpent: totalSpent.toFixed(2),
                remainingAmount: remainingAmount.toFixed(2),
                isExceeded: remainingAmount < 0,
            },
            categoryBudgets: formattedCategoryBudgets,
            categoryBudgetSummary: {
                allocatedAmount: allocatedAmount.toFixed(2),
                isExceeded: allocatedAmount > totalAmount,
                exceededAmount: exceededAmount.toFixed(2),
            },
        },
    };
};

export const createBudget = async (budgetData) => {
    const userId = await getAuthUserId();
    const rawMonth = budgetData.month || budgetData.budget_month;
    const budgetMonth = rawMonth.length === 7 ? `${rawMonth}-01` : rawMonth;
    const totalAmount = Number(
        budgetData.totalAmount ?? budgetData.total_amount
    );

    const { data, error } = await supabase
        .from("budgets")
        .insert({
            user_id: userId,
            budget_month: budgetMonth,
            total_amount: totalAmount,
        })
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to create budget.");
    return { success: true, data };
};

export const updateBudget = async (budgetId, budgetData) => {
    const userId = await getAuthUserId();
    const totalAmount = Number(
        budgetData.totalAmount ?? budgetData.total_amount
    );

    const { data, error } = await supabase
        .from("budgets")
        .update({
            total_amount: totalAmount,
            updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .eq("budget_id", budgetId)
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to update budget.");
    return { success: true, data };
};

export const createCategoryBudget = async (budgetId, categoryData) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("budget_categories")
        .insert({
            budget_id: budgetId,
            user_id: userId,
            category_id: categoryData.categoryId ?? categoryData.category_id,
            amount: Number(categoryData.amount),
        })
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to add category budget.");
    return { success: true, data };
};

export const updateCategoryBudget = async (
    budgetId,
    categoryId,
    categoryData
) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("budget_categories")
        .update({
            amount: Number(categoryData.amount),
            updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId)
        .eq("budget_id", budgetId)
        .eq("category_id", categoryId)
        .select("*")
        .single();

    if (error) throwSupabaseError(error, "Failed to update category budget.");
    return { success: true, data };
};

export const deleteCategoryBudget = async (budgetId, categoryId) => {
    const userId = await getAuthUserId();
    const { error } = await supabase
        .from("budget_categories")
        .delete()
        .eq("user_id", userId)
        .eq("budget_id", budgetId)
        .eq("category_id", categoryId);

    if (error) throwSupabaseError(error, "Failed to delete category budget.");
    return { success: true };
};

// ========================================
// RECURRING APIs
// ========================================
const RECURRING_CURRENCY_META_KEY = "devo-recurring-currency-meta";

const readRecurringCurrencyMeta = () => {
    try {
        const raw = localStorage.getItem(RECURRING_CURRENCY_META_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

const saveRecurringCurrencyMeta = (recurringId, originalCurrency, originalAmount) => {
    if (!recurringId) return;
    try {
        const meta = readRecurringCurrencyMeta();
        meta[recurringId] = {
            original_currency: originalCurrency || "VND",
            original_amount: Number(originalAmount),
        };
        localStorage.setItem(RECURRING_CURRENCY_META_KEY, JSON.stringify(meta));
    } catch {
        // Ignore storage errors
    }
};

const mapRecurringRow = (row) => {
    const localMeta = readRecurringCurrencyMeta()[row.recurring_id];
    const origCurrency =
        row.original_currency || localMeta?.original_currency || "VND";
    const origAmount =
        row.original_amount ??
        (localMeta?.original_amount !== undefined ? localMeta.original_amount : row.amount);
    return {
        ...row,
        original_currency: origCurrency,
        original_amount: origAmount,
        category_name: row.categories?.name || "",
        category_color: row.categories?.color || null,
        category_icon: row.categories?.icon || null,
        payment_method_name: row.payment_methods?.name || null,
        payment_method_type: row.payment_methods?.type || null,
        payment_method_icon: row.payment_methods?.icon || null,
    };
};

export const getRecurring = async () => {
    const userId = await getAuthUserId();
    try {
        await supabase.rpc("process_due_recurring_transactions");
    } catch {
        // Ignore if RPC is not installed yet
    }

    const { data, error } = await supabase
        .from("recurring_transactions")
        .select(
            "*, categories(name, color, icon), payment_methods(name, type, icon)"
        )
        .eq("user_id", userId)
        .order("next_due_date", { ascending: true });

    if (error) throwSupabaseError(error, "Failed to load recurring items.");
    return { success: true, data: (data || []).map(mapRecurringRow) };
};

export const getRecurringById = async (recurringId) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("recurring_transactions")
        .select(
            "*, categories(name, color, icon), payment_methods(name, type, icon)"
        )
        .eq("user_id", userId)
        .eq("recurring_id", recurringId)
        .single();

    if (error) throwSupabaseError(error, "Recurring transaction not found.");
    return { success: true, data: mapRecurringRow(data) };
};

export const createRecurring = async (recurringData) => {
    const userId = await getAuthUserId();
    const categoryId = toUuidOrNull(
        recurringData.category_id ?? recurringData.categoryId
    );
    if (!categoryId) {
        const err = new Error("Please select a category.");
        err.status = 400;
        throw err;
    }

    const startDate =
        toDateOrNull(recurringData.start_date ?? recurringData.startDate) ||
        new Date().toISOString().slice(0, 10);

    const basePayload = {
        user_id: userId,
        category_id: categoryId,
        payment_method_id: toUuidOrNull(
            recurringData.payment_method_id ??
                recurringData.paymentMethodId
        ),
        type: recurringData.type,
        amount: Number(recurringData.amount),
        description: recurringData.description || null,
        frequency: recurringData.frequency,
        start_date: startDate,
        end_date: toDateOrNull(
            recurringData.end_date ?? recurringData.endDate
        ),
        next_due_date:
            toDateOrNull(
                recurringData.next_due_date ?? recurringData.nextDueDate
            ) || startDate,
    };

    const origCurrency =
        recurringData.original_currency ??
        recurringData.originalCurrency ??
        "VND";
    const origAmount = Number(
        recurringData.original_amount ??
            recurringData.originalAmount ??
            recurringData.amount
    );

    const fullPayload = {
        ...basePayload,
        original_currency: origCurrency,
        original_amount: origAmount,
    };

    let { data, error } = await supabase
        .from("recurring_transactions")
        .insert(fullPayload)
        .select("*")
        .single();

    if (error && isMissingColumnError(error)) {
        ({ data, error } = await supabase
            .from("recurring_transactions")
            .insert(basePayload)
            .select("*")
            .single());
    }

    if (error) throwSupabaseError(error, "Failed to create recurring item.");
    saveRecurringCurrencyMeta(data.recurring_id, origCurrency, origAmount);
    return {
        success: true,
        data: {
            ...data,
            original_currency: data.original_currency || origCurrency,
            original_amount: data.original_amount ?? origAmount,
        },
    };
};

export const updateRecurring = async (recurringId, recurringData) => {
    const userId = await getAuthUserId();
    const updates = {};
    if (
        recurringData.category_id !== undefined ||
        recurringData.categoryId !== undefined
    ) {
        const categoryId = toUuidOrNull(
            recurringData.category_id ?? recurringData.categoryId
        );
        if (!categoryId) {
            const err = new Error("Please select a category.");
            err.status = 400;
            throw err;
        }
        updates.category_id = categoryId;
    }
    if (
        recurringData.payment_method_id !== undefined ||
        recurringData.paymentMethodId !== undefined
    ) {
        updates.payment_method_id = toUuidOrNull(
            recurringData.payment_method_id ?? recurringData.paymentMethodId
        );
    }
    if (recurringData.type !== undefined) updates.type = recurringData.type;
    if (recurringData.amount !== undefined)
        updates.amount = Number(recurringData.amount);
    if (recurringData.description !== undefined)
        updates.description = recurringData.description || null;
    if (recurringData.frequency !== undefined)
        updates.frequency = recurringData.frequency;
    if (
        recurringData.start_date !== undefined ||
        recurringData.startDate !== undefined
    ) {
        updates.start_date = toDateOrNull(
            recurringData.start_date ?? recurringData.startDate
        );
    }
    if (
        recurringData.end_date !== undefined ||
        recurringData.endDate !== undefined
    ) {
        updates.end_date = toDateOrNull(
            recurringData.end_date ?? recurringData.endDate
        );
    }
    if (
        recurringData.next_due_date !== undefined ||
        recurringData.nextDueDate !== undefined
    ) {
        updates.next_due_date = toDateOrNull(
            recurringData.next_due_date ?? recurringData.nextDueDate
        );
    }

    const origCurrency =
        recurringData.original_currency ?? recurringData.originalCurrency;
    const origAmount =
        recurringData.original_amount ?? recurringData.originalAmount;
    if (origCurrency !== undefined) updates.original_currency = origCurrency;
    if (origAmount !== undefined) updates.original_amount = Number(origAmount);

    let { data, error } = await supabase
        .from("recurring_transactions")
        .update(updates)
        .eq("user_id", userId)
        .eq("recurring_id", recurringId)
        .select("*")
        .single();

    if (error && isMissingColumnError(error)) {
        const fallbackUpdates = { ...updates };
        delete fallbackUpdates.original_currency;
        delete fallbackUpdates.original_amount;
        ({ data, error } = await supabase
            .from("recurring_transactions")
            .update(fallbackUpdates)
            .eq("user_id", userId)
            .eq("recurring_id", recurringId)
            .select("*")
            .single());
    }

    if (error) throwSupabaseError(error, "Failed to update recurring item.");
    if (origCurrency !== undefined && origAmount !== undefined) {
        saveRecurringCurrencyMeta(recurringId, origCurrency, origAmount);
    }
    return { success: true, data };
};

export const toggleRecurring = async (recurringId, isActive) => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("recurring_transactions")
        .update({ is_active: Boolean(isActive) })
        .eq("user_id", userId)
        .eq("recurring_id", recurringId)
        .select("*")
        .single();

    if (error)
        throwSupabaseError(error, "Failed to update recurring status.");
    return { success: true, data };
};

// ========================================
// SMART ANALYSIS API
// ========================================
export const getSmartAnalysis = async (startDate, endDate) => {
    const userId = await getAuthUserId();

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const periodDays =
        Math.round((end.getTime() - start.getTime()) / 86400000) + 1;

    const previousEnd = new Date(start);
    previousEnd.setUTCDate(previousEnd.getUTCDate() - 1);
    const previousStart = new Date(previousEnd);
    previousStart.setUTCDate(previousStart.getUTCDate() - periodDays + 1);

    const previousStartDate = previousStart.toISOString().slice(0, 10);
    const previousEndDate = previousEnd.toISOString().slice(0, 10);

    const [currentRows, prevRows] = await Promise.all([
        fetchAllRows(
            () =>
                supabase
                    .from("transactions")
                    .select(
                        "type, amount, original_currency, original_amount, category_id, transaction_date, categories(name, color, icon)"
                    )
                    .eq("user_id", userId)
                    .is("deleted_at", null)
                    .gte("transaction_date", startDate)
                    .lte("transaction_date", endDate),
            "Failed to load smart analysis."
        ),
        fetchAllRows(
            () =>
                supabase
                    .from("transactions")
                    .select("type, amount")
                    .eq("user_id", userId)
                    .is("deleted_at", null)
                    .gte("transaction_date", previousStartDate)
                    .lte("transaction_date", previousEndDate),
            "Failed to load previous period."
        ),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    const catMap = new Map();
    const monthMap = new Map();

    for (const row of currentRows || []) {
        const amt = toNum(row.amount);
        const monthKey = String(row.transaction_date).slice(0, 7);
        if (!monthMap.has(monthKey)) {
            monthMap.set(monthKey, { income: 0, expenses: 0 });
        }
        const monthEntry = monthMap.get(monthKey);

        if (row.type === "income") {
            totalIncome += amt;
            monthEntry.income += amt;
        } else {
            totalExpenses += amt;
            monthEntry.expenses += amt;
            const catId = row.category_id;
            const origCurr = row.original_currency || "VND";
            const origAmt = toNum(row.original_amount ?? row.amount);
            if (!catMap.has(catId)) {
                catMap.set(catId, {
                    category_id: catId,
                    category_name: row.categories?.name || "Unknown",
                    category_color: row.categories?.color || "#64748b",
                    category_icon: row.categories?.icon || null,
                    total_amount: 0,
                    currency_totals: {},
                });
            }
            const catEntry = catMap.get(catId);
            catEntry.total_amount += amt;
            catEntry.currency_totals[origCurr] =
                (catEntry.currency_totals[origCurr] || 0) + origAmt;
        }
    }

    let previousExpenses = 0;
    for (const row of prevRows || []) {
        if (row.type === "expense") previousExpenses += toNum(row.amount);
    }

    const categoryAnalysis = Array.from(catMap.values())
        .sort((a, b) => b.total_amount - a.total_amount)
        .map((c) => ({
            ...c,
            percentage:
                totalExpenses > 0
                    ? Number(((c.total_amount / totalExpenses) * 100).toFixed(2))
                    : 0,
        }));

    const monthlyTrend = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, values]) => ({
            month,
            income: values.income,
            expenses: values.expenses,
            total_expenses: values.expenses,
        }));

    const expenseChange =
        previousExpenses === 0
            ? totalExpenses === 0
                ? 0
                : null
            : Number(
                  (
                      ((totalExpenses - previousExpenses) / previousExpenses) *
                      100
                  ).toFixed(2)
              );

    const insights = [];
    if (previousExpenses === 0 && totalExpenses > 0) {
        insights.push({
            type: "expense_no_previous_data",
            message:
                "You had no expenses in the previous period, so a percentage comparison is unavailable.",
            percentage: null,
        });
    } else if (totalExpenses > previousExpenses) {
        insights.push({
            type: "expense_increase",
            message:
                "Your expenses increased compared to the previous period.",
            percentage: expenseChange,
        });
    } else if (totalExpenses < previousExpenses) {
        insights.push({
            type: "expense_decrease",
            message:
                "Your expenses decreased compared to the previous period.",
            percentage: Math.abs(expenseChange),
        });
    } else {
        insights.push({
            type: "expense_stable",
            message:
                "Your expenses remained unchanged compared to the previous period.",
            percentage: 0,
        });
    }

    if (categoryAnalysis.length > 0) {
        const top = categoryAnalysis[0];
        insights.push({
            type: "highest_spending_category",
            category_name: top.category_name,
            category_icon: top.category_icon || null,
            total_amount: top.total_amount,
            percentage: top.percentage,
        });
    }

    const budgetMonth = `${endDate.slice(0, 7)}-01`;
    const isSameMonth = startDate.slice(0, 7) === endDate.slice(0, 7);

    let budgetAnalysis = null;
    const recommendations = [];

    if (isSameMonth) {
        const { data: monthlyBudget } = await supabase
            .from("budgets")
            .select("total_amount")
            .eq("user_id", userId)
            .eq("budget_month", budgetMonth)
            .maybeSingle();

        if (monthlyBudget) {
            const budgetAmount = toNum(monthlyBudget.total_amount);
            const remainingBudget = budgetAmount - totalExpenses;
            const usagePct =
                budgetAmount > 0
                    ? Number(((totalExpenses / budgetAmount) * 100).toFixed(2))
                    : 0;
            budgetAnalysis = {
                budget_amount: budgetAmount,
                total_expenses: totalExpenses,
                remaining_budget: remainingBudget,
                usage_percentage: usagePct,
            };

            if (remainingBudget < 0) {
                recommendations.push({
                    type: "budget_exceeded",
                    message:
                        "You have exceeded your monthly budget. Consider reducing non-essential expenses.",
                });
            } else if (usagePct >= 80) {
                recommendations.push({
                    type: "budget_warning",
                    message:
                        "You have used at least 80% of your monthly budget. Monitor your spending carefully.",
                });
            } else {
                recommendations.push({
                    type: "budget_healthy",
                    message:
                        "Your spending is currently within your monthly budget.",
                });
            }
        }
    }

    if (!budgetAnalysis) {
        recommendations.push({
            type: "no_budget",
            message: "Set a monthly budget to better manage your expenses.",
        });
    }

    return {
        success: true,
        data: {
            period: { start_date: startDate, end_date: endDate },
            previous_period: {
                start_date: previousStartDate,
                end_date: previousEndDate,
            },
            summary: {
                total_income: totalIncome,
                total_expenses: totalExpenses,
                net_balance: totalIncome - totalExpenses,
            },
            expense_comparison: {
                current_expenses: totalExpenses,
                previous_expenses: previousExpenses,
                percentage_change: expenseChange,
            },
            category_analysis: categoryAnalysis,
            monthly_trend: monthlyTrend,
            budget_analysis: budgetAnalysis,
            insights,
            recommendations,
        },
    };
};

// ========================================
// WHAT-IF SIMULATOR API
// ========================================
export const runSimulator = async (simulationData) => {
    const userId = await getAuthUserId();
    const {
        month,
        expenseReductions = [],
        budgetAdjustment = {},
        monthlySavingsTarget = 0,
    } = simulationData;

    const { startDate, endDate, budgetMonth } = getMonthRange(month);

    const [txRows, { data: catRows, error: catErr }, { data: budgetRow }] =
        await Promise.all([
            fetchAllRows(
                () =>
                    supabase
                        .from("transactions")
                        .select("type, amount, category_id")
                        .eq("user_id", userId)
                        .is("deleted_at", null)
                        .gte("transaction_date", startDate)
                        .lte("transaction_date", endDate),
                "Failed to load transactions."
            ),
            supabase
                .from("categories")
                .select("category_id, name, type, icon")
                .eq("user_id", userId)
                .eq("is_active", true),
            supabase
                .from("budgets")
                .select("budget_id, total_amount")
                .eq("user_id", userId)
                .eq("budget_month", budgetMonth)
                .maybeSingle(),
        ]);

    if (catErr) throwSupabaseError(catErr, "Failed to load categories.");

    let totalIncome = 0;
    let totalExpenses = 0;
    const spentByCat = new Map();

    for (const tx of txRows || []) {
        const amt = toNum(tx.amount);
        if (tx.type === "income") {
            totalIncome += amt;
        } else {
            totalExpenses += amt;
            spentByCat.set(
                tx.category_id,
                (spentByCat.get(tx.category_id) || 0) + amt
            );
        }
    }

    const catById = new Map((catRows || []).map((c) => [c.category_id, c]));
    const reductionDetails = [];

    for (const reduction of expenseReductions) {
        const cat = catById.get(reduction.categoryId);
        if (!cat || cat.type !== "expense") continue;
        const actualSpent = spentByCat.get(cat.category_id) || 0;
        const pct = Number(reduction.reductionPercentage);
        const reductionAmount = (actualSpent * pct) / 100;
        reductionDetails.push({
            categoryId: cat.category_id,
            categoryName: cat.name,
            categoryIcon: cat.icon || null,
            actualSpent,
            reductionPercentage: pct,
            reductionAmount,
            projectedSpent: actualSpent - reductionAmount,
        });
    }

    const totalExpenseReduction = reductionDetails.reduce(
        (sum, item) => sum + item.reductionAmount,
        0
    );
    const projectedExpenses = Math.max(totalExpenses - totalExpenseReduction, 0);

    let originalCategoryBudgets = [];
    if (budgetRow) {
        const { data: cbRows } = await supabase
            .from("budget_categories")
            .select("category_id, amount")
            .eq("budget_id", budgetRow.budget_id)
            .eq("user_id", userId);
        originalCategoryBudgets = cbRows || [];
    }

    const originalTotalBudget = budgetRow ? toNum(budgetRow.total_amount) : 0;
    const adjustedTotalBudget =
        budgetAdjustment.totalAmount !== undefined
            ? Number(budgetAdjustment.totalAmount)
            : originalTotalBudget;

    const categoryBudgetMap = new Map(
        originalCategoryBudgets.map((item) => [
            item.category_id,
            toNum(item.amount),
        ])
    );

    for (const adj of budgetAdjustment.categoryBudgets || []) {
        categoryBudgetMap.set(adj.categoryId, Number(adj.amount));
    }

    const originalAllocatedBudget = originalCategoryBudgets.reduce(
        (sum, item) => sum + toNum(item.amount),
        0
    );
    const adjustedAllocatedBudget = Array.from(
        categoryBudgetMap.values()
    ).reduce((sum, amt) => sum + amt, 0);

    const baselineBalance = totalIncome - totalExpenses;
    const projectedBalance = totalIncome - projectedExpenses;
    const balanceAfterSavings =
        projectedBalance - Number(monthlySavingsTarget);

    const fmt = (v) => Number(v.toFixed(2)).toFixed(2);

    return {
        success: true,
        data: {
            month,
            actual: {
                totalIncome: fmt(totalIncome),
                totalExpenses: fmt(totalExpenses),
                netBalance: fmt(baselineBalance),
                totalBudget: fmt(originalTotalBudget),
                allocatedCategoryBudget: fmt(originalAllocatedBudget),
            },
            simulation: {
                totalIncome: fmt(totalIncome),
                totalExpenseReduction: fmt(totalExpenseReduction),
                projectedExpenses: fmt(projectedExpenses),
                projectedBalance: fmt(projectedBalance),
                totalBudget: fmt(adjustedTotalBudget),
                allocatedCategoryBudget: fmt(adjustedAllocatedBudget),
                monthlySavingsTarget: fmt(Number(monthlySavingsTarget)),
                balanceAfterSavings: fmt(balanceAfterSavings),
                canReachSavingsGoal: balanceAfterSavings >= 0,
            },
            expenseReductions: reductionDetails.map((item) => ({
                categoryId: item.categoryId,
                categoryName: item.categoryName,
                categoryIcon: item.categoryIcon || null,
                actualSpent: fmt(item.actualSpent),
                reductionPercentage: item.reductionPercentage,
                reductionAmount: fmt(item.reductionAmount),
                projectedSpent: fmt(item.projectedSpent),
            })),
            budgetComparison: {
                originalTotalBudget: fmt(originalTotalBudget),
                adjustedTotalBudget: fmt(adjustedTotalBudget),
                originalAllocatedBudget: fmt(originalAllocatedBudget),
                adjustedAllocatedBudget: fmt(adjustedAllocatedBudget),
                isTotalBudgetExceeded:
                    adjustedAllocatedBudget > adjustedTotalBudget,
            },
        },
    };
};

const LEGACY_DB_CURRENCIES = ["VND", "USD", "THB"];

const readLocalEnabledCurrencies = () => {
    try {
        const raw = localStorage.getItem("devo_enabled_currencies");
        const parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
    } catch {
        return null;
    }
};

const readLocalCurrency = () => {
    try {
        return localStorage.getItem("devo_currency") || null;
    } catch {
        return null;
    }
};

// ========================================
// SETTINGS APIs
// ========================================
export const getSettings = async () => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

    if (error) throwSupabaseError(error, "Failed to load settings.");

    let settingsRow = data;
    if (!settingsRow) {
        const { data: created, error: createErr } = await supabase
            .from("user_settings")
            .upsert({ user_id: userId }, { onConflict: "user_id" })
            .select("*")
            .single();
        if (createErr)
            throwSupabaseError(createErr, "Failed to initialize settings.");
        settingsRow = created;
    }

    // Merge extra locally-enabled currencies if Supabase still has legacy 3-currency constraint
    const localEnabled = readLocalEnabledCurrencies();
    const dbEnabled = Array.isArray(settingsRow.enabled_currencies)
        ? settingsRow.enabled_currencies
        : [];
    const hasExtraLocal =
        localEnabled &&
        localEnabled.some((code) => !LEGACY_DB_CURRENCIES.includes(code));

    const mergedEnabled = hasExtraLocal
        ? localEnabled
        : dbEnabled.length > 0
          ? dbEnabled
          : localEnabled || ["VND"];

    const localCurr = readLocalCurrency();
    const mergedCurrency =
        localCurr &&
        !LEGACY_DB_CURRENCIES.includes(localCurr) &&
        mergedEnabled.includes(localCurr)
            ? localCurr
            : settingsRow.currency;

    return {
        success: true,
        data: {
            settings: {
                ...settingsRow,
                currency: mergedCurrency,
                enabled_currencies: mergedEnabled,
            },
        },
    };
};

export const updateSettings = async (settingsData) => {
    const userId = await getAuthUserId();
    const updates = {
        user_id: userId,
        updated_at: new Date().toISOString(),
    };
    if (settingsData.theme !== undefined) updates.theme = settingsData.theme;
    if (settingsData.palette !== undefined)
        updates.palette = settingsData.palette;
    if (settingsData.currency !== undefined)
        updates.currency = settingsData.currency;
    const numFmt = settingsData.number_format ?? settingsData.numberFormat;
    if (numFmt !== undefined) updates.number_format = numFmt;
    const enabled =
        settingsData.enabled_currencies ?? settingsData.enabledCurrencies;
    if (Array.isArray(enabled) && enabled.length > 0) {
        updates.enabled_currencies = enabled;
    }

    let { data, error } = await supabase
        .from("user_settings")
        .upsert(updates, { onConflict: "user_id" })
        .select("*")
        .single();

    if (
        error &&
        (isMissingColumnError(error) || isCheckConstraintError(error))
    ) {
        const fallbackUpdates = { ...updates };
        if (isMissingColumnError(error)) {
            delete fallbackUpdates.palette;
        }
        if (isCheckConstraintError(error)) {
            if (
                fallbackUpdates.currency &&
                !LEGACY_DB_CURRENCIES.includes(fallbackUpdates.currency)
            ) {
                fallbackUpdates.currency = "VND";
            }
            if (Array.isArray(fallbackUpdates.enabled_currencies)) {
                const legacyOnly = fallbackUpdates.enabled_currencies.filter(
                    (code) => LEGACY_DB_CURRENCIES.includes(code)
                );
                fallbackUpdates.enabled_currencies =
                    legacyOnly.length > 0 ? legacyOnly : ["VND"];
            }
        }

        ({ data, error } = await supabase
            .from("user_settings")
            .upsert(fallbackUpdates, { onConflict: "user_id" })
            .select("*")
            .single());

        if (
            error &&
            isMissingColumnError(error) &&
            fallbackUpdates.enabled_currencies
        ) {
            delete fallbackUpdates.enabled_currencies;
            ({ data, error } = await supabase
                .from("user_settings")
                .upsert(fallbackUpdates, { onConflict: "user_id" })
                .select("*")
                .single());
        }
    }

    if (error) throwSupabaseError(error, "Failed to update settings.");
    return {
        success: true,
        data: {
            settings: {
                ...data,
                currency: updates.currency ?? data.currency,
                enabled_currencies:
                    updates.enabled_currencies ?? data.enabled_currencies,
            },
        },
    };
};

export const changePassword = async (passwordData) => {
    const currentPassword =
        passwordData.currentPassword ?? passwordData.current_password ?? "";
    const newPassword =
        passwordData.newPassword ?? passwordData.new_password ?? "";

    // Verify current password for email/password accounts before allowing update
    if (currentPassword) {
        const {
            data: { user },
            error: userErr,
        } = await supabase.auth.getUser();
        if (userErr || !user?.email) {
            throwSupabaseError(userErr, "Not authenticated.");
        }
        const { error: verifyErr } = await supabase.auth.signInWithPassword({
            email: user.email,
            password: currentPassword,
        });
        if (verifyErr) {
            const err = new Error("Current password is incorrect.");
            err.status = 401;
            throw err;
        }
    }

    const { error } = await supabase.auth.updateUser({
        password: newPassword,
    });
    if (error) throwSupabaseError(error, "Failed to change password.");
    return { success: true };
};


// ========================================
// SUPPORT TICKETS API (Help Center)
// ========================================
const LOCAL_TICKETS_KEY = "devo-support-tickets";

const readLocalTickets = () => {
    try {
        const raw = localStorage.getItem(LOCAL_TICKETS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

export const getSupportTickets = async () => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5);

    if (error) {
        return { success: true, data: readLocalTickets().slice(0, 5) };
    }

    return { success: true, data: data || [] };
};

export const createSupportTicket = async ({ topic, subject, message }) => {
    const userId = await getAuthUserId();
    const payload = {
        user_id: userId,
        topic: String(topic || "general"),
        subject: String(subject || "").trim(),
        message: String(message || "").trim(),
        status: "open",
    };

    const { data, error } = await supabase
        .from("support_tickets")
        .insert(payload)
        .select("*")
        .single();

    if (error) {
        const localTicket = {
            ...payload,
            ticket_id: `local-${Date.now()}`,
            created_at: new Date().toISOString(),
        };
        try {
            const existing = readLocalTickets();
            localStorage.setItem(
                LOCAL_TICKETS_KEY,
                JSON.stringify([localTicket, ...existing].slice(0, 10))
            );
        } catch {
            // ignore storage errors
        }
        return { success: true, data: localTicket, storedInCloud: false };
    }

    return { success: true, data, storedInCloud: true };
};


// ========================================
// PAYMENT METHOD DELETE API
// ========================================
export const deletePaymentMethod = async (paymentMethodId) => {
    const userId = await getAuthUserId();

    // Detach payment_method_id from existing transactions and recurring rules (nullable FK)
    const { error: txErr } = await supabase
        .from("transactions")
        .update({ payment_method_id: null })
        .eq("user_id", userId)
        .eq("payment_method_id", paymentMethodId);
    if (txErr) throwSupabaseError(txErr, "Failed to detach payment method from transactions.");

    const { error: recErr } = await supabase
        .from("recurring_transactions")
        .update({ payment_method_id: null })
        .eq("user_id", userId)
        .eq("payment_method_id", paymentMethodId);
    if (recErr) throwSupabaseError(recErr, "Failed to detach payment method from recurring rules.");

    const { error } = await supabase
        .from("payment_methods")
        .delete()
        .eq("user_id", userId)
        .eq("payment_method_id", paymentMethodId);

    if (error) throwSupabaseError(error, "Failed to delete payment method.");
    return { success: true };
};

// ========================================
// SAVINGS GOALS APIs (Supabase + localStorage fallback)
// ========================================
const GOALS_STORAGE_PREFIX = "devo_savings_goals_";

const isMissingGoalsTableError = (error) => {
    const msg = String(error?.message || "").toLowerCase();
    return (
        error?.code === "42P01" ||
        msg.includes("savings_goals") ||
        msg.includes("schema cache")
    );
};

const readLocalGoals = (userId) => {
    try {
        const raw = localStorage.getItem(`${GOALS_STORAGE_PREFIX}${userId}`);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

const writeLocalGoals = (userId, goals) => {
    try {
        localStorage.setItem(
            `${GOALS_STORAGE_PREFIX}${userId}`,
            JSON.stringify(goals)
        );
    } catch {
        // Ignore storage quota errors
    }
};

export const getSavingsGoals = async () => {
    const userId = await getAuthUserId();
    const { data, error } = await supabase
        .from("savings_goals")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error && isMissingGoalsTableError(error)) {
        return { success: true, data: readLocalGoals(userId) };
    }
    if (error) throwSupabaseError(error, "Failed to load savings goals.");
    return { success: true, data: data || [] };
};

export const createSavingsGoal = async (goalData) => {
    const userId = await getAuthUserId();
    const payload = {
        user_id: userId,
        name: String(goalData.name || "").trim(),
        target_amount: Number(goalData.target_amount ?? goalData.targetAmount),
        current_amount: Number(
            goalData.current_amount ?? goalData.currentAmount ?? 0
        ),
        currency: goalData.currency || "VND",
        target_date: toDateOrNull(goalData.target_date ?? goalData.targetDate),
        icon: goalData.icon || "target",
        color: goalData.color || "#2563eb",
    };

    const { data, error } = await supabase
        .from("savings_goals")
        .insert(payload)
        .select("*")
        .single();

    if (error && isMissingGoalsTableError(error)) {
        const localGoal = {
            ...payload,
            goal_id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        const list = [localGoal, ...readLocalGoals(userId)];
        writeLocalGoals(userId, list);
        return { success: true, data: localGoal };
    }
    if (error) throwSupabaseError(error, "Failed to create savings goal.");
    return { success: true, data };
};

export const updateSavingsGoal = async (goalId, goalData) => {
    const userId = await getAuthUserId();
    const updates = { updated_at: new Date().toISOString() };
    if (goalData.name !== undefined) updates.name = String(goalData.name).trim();
    if (goalData.target_amount !== undefined || goalData.targetAmount !== undefined) {
        updates.target_amount = Number(
            goalData.target_amount ?? goalData.targetAmount
        );
    }
    if (goalData.current_amount !== undefined || goalData.currentAmount !== undefined) {
        updates.current_amount = Math.max(
            0,
            Number(goalData.current_amount ?? goalData.currentAmount)
        );
    }
    if (goalData.currency !== undefined) updates.currency = goalData.currency;
    if (goalData.target_date !== undefined || goalData.targetDate !== undefined) {
        updates.target_date = toDateOrNull(
            goalData.target_date ?? goalData.targetDate
        );
    }
    if (goalData.icon !== undefined) updates.icon = goalData.icon;
    if (goalData.color !== undefined) updates.color = goalData.color;

    const { data, error } = await supabase
        .from("savings_goals")
        .update(updates)
        .eq("user_id", userId)
        .eq("goal_id", goalId)
        .select("*")
        .single();

    if (error && isMissingGoalsTableError(error)) {
        const list = readLocalGoals(userId).map((item) =>
            item.goal_id === goalId ? { ...item, ...updates } : item
        );
        writeLocalGoals(userId, list);
        return {
            success: true,
            data: list.find((item) => item.goal_id === goalId) || null,
        };
    }
    if (error) throwSupabaseError(error, "Failed to update savings goal.");
    return { success: true, data };
};

export const deleteSavingsGoal = async (goalId) => {
    const userId = await getAuthUserId();
    const { error } = await supabase
        .from("savings_goals")
        .delete()
        .eq("user_id", userId)
        .eq("goal_id", goalId);

    if (error && isMissingGoalsTableError(error)) {
        const list = readLocalGoals(userId).filter((item) => item.goal_id !== goalId);
        writeLocalGoals(userId, list);
        return { success: true };
    }
    if (error) throwSupabaseError(error, "Failed to delete savings goal.");
    return { success: true };
};

// ========================================
// LIVE NOTIFICATIONS (Derived from real Supabase user data)
// ========================================
let notificationsCache = { userId: null, fetchedAt: 0, items: [] };
const NOTIFICATIONS_TTL_MS = 45 * 1000;

export const getLiveNotifications = async ({ forceRefresh = false } = {}) => {
    const userId = await getAuthUserId();
    if (
        !forceRefresh &&
        notificationsCache.userId === userId &&
        Date.now() - notificationsCache.fetchedAt < NOTIFICATIONS_TTL_MS
    ) {
        return { success: true, data: notificationsCache.items };
    }

    const now = new Date();
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const { startDate, endDate, budgetMonth } = getMonthRange(monthStr);

    const [budgetRes, monthExpRes, goalsRes, recurringRes, latestTxRes, ticketsRes] =
        await Promise.all([
            supabase
                .from("budgets")
                .select("budget_id, total_amount")
                .eq("user_id", userId)
                .eq("budget_month", budgetMonth)
                .maybeSingle()
                .then((r) => r.data)
                .catch(() => null),
            supabase
                .from("transactions")
                .select("amount")
                .eq("user_id", userId)
                .eq("type", "expense")
                .is("deleted_at", null)
                .gte("transaction_date", startDate)
                .lte("transaction_date", endDate)
                .then((r) => r.data || [])
                .catch(() => []),
            getSavingsGoals()
                .then((r) => r?.data || [])
                .catch(() => []),
            supabase
                .from("recurring_transactions")
                .select("recurring_id, is_active")
                .eq("user_id", userId)
                .eq("is_active", true)
                .then((r) => r.data || [])
                .catch(() => []),
            supabase
                .from("transactions")
                .select(
                    "transactions_id, type, amount, original_currency, original_amount, description, transaction_date, created_at, categories(name, icon)"
                )
                .eq("user_id", userId)
                .is("deleted_at", null)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle()
                .then((r) => r.data)
                .catch(() => null),
            supabase
                .from("support_tickets")
                .select("ticket_id, subject, admin_reply, created_at")
                .eq("user_id", userId)
                .not("admin_reply", "is", null)
                .order("created_at", { ascending: false })
                .limit(2)
                .then((r) => r.data || [])
                .catch(() => []),
        ]);

    const items = [];

    // 1. Monthly Budget Alert
    if (budgetRes && Number(budgetRes.total_amount) > 0) {
        const totalBudget = Number(budgetRes.total_amount);
        const spent = monthExpRes.reduce((sum, row) => sum + toNum(row.amount), 0);
        const pct = Math.round((spent / totalBudget) * 100);
        if (pct >= 100) {
            items.push({
                id: `budget-exceeded-${monthStr}-${pct}`,
                kind: "budget_exceeded",
                tone: "danger",
                page: "budget",
                meta: { pct, spent, totalBudget },
                timestamp: now.toISOString(),
            });
        } else if (pct >= 80) {
            items.push({
                id: `budget-warning-${monthStr}-${Math.floor(pct / 5) * 5}`,
                kind: "budget_warning",
                tone: "warning",
                page: "budget",
                meta: { pct, spent, totalBudget },
                timestamp: now.toISOString(),
            });
        }
    }

    // 2. Support Ticket Replies from Admin
    for (const ticket of ticketsRes || []) {
        if (String(ticket.admin_reply || "").trim()) {
            items.push({
                id: `support-reply-${ticket.ticket_id}`,
                kind: "support_reply",
                tone: "primary",
                page: "help",
                meta: {
                    subject: ticket.subject,
                    reply: ticket.admin_reply,
                },
                timestamp: ticket.updated_at || ticket.created_at,
            });
        }
    }

    // 3. Savings Goals Milestones (>= 80% or 100%)
    for (const goal of goalsRes || []) {
        const target = toNum(goal.target_amount);
        const current = toNum(goal.current_amount);
        if (target <= 0) continue;
        const pct = Math.round((current / target) * 100);
        if (pct >= 100) {
            items.push({
                id: `goal-done-${goal.goal_id}`,
                kind: "goal_completed",
                tone: "success",
                page: "savings-goals",
                meta: { name: goal.name, pct: 100 },
                timestamp: goal.updated_at || goal.created_at,
            });
        } else if (pct >= 80) {
            items.push({
                id: `goal-near-${goal.goal_id}-${Math.floor(pct / 10) * 10}`,
                kind: "goal_near",
                tone: "info",
                page: "savings-goals",
                meta: { name: goal.name, pct },
                timestamp: goal.updated_at || goal.created_at,
            });
        }
    }

    // 4. Active Recurring Rules Summary
    if (Array.isArray(recurringRes) && recurringRes.length > 0) {
        items.push({
            id: `recurring-active-${recurringRes.length}`,
            kind: "recurring_active",
            tone: "info",
            page: "recurring",
            meta: { count: recurringRes.length },
            timestamp: now.toISOString(),
        });
    }

    // 5. Latest Transaction Recorded
    if (latestTxRes) {
        items.push({
            id: `tx-latest-${latestTxRes.transactions_id}`,
            kind: "latest_transaction",
            tone: latestTxRes.type === "income" ? "success" : "primary",
            page: "transactions",
            meta: {
                type: latestTxRes.type,
                amount: toNum(latestTxRes.amount),
                originalAmount: toNum(
                    latestTxRes.original_amount ?? latestTxRes.amount
                ),
                originalCurrency: latestTxRes.original_currency || "VND",
                categoryName: latestTxRes.categories?.name || "",
                description: latestTxRes.description || "",
            },
            timestamp: latestTxRes.created_at || latestTxRes.transaction_date,
        });
    }

    notificationsCache = { userId, fetchedAt: Date.now(), items };
    return { success: true, data: items };
};
