import { supabase } from "./supabase";

const ensureUserProfile = async (authUser) => {
    if (!authUser) return null;

    const { data: existing, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", authUser.id)
        .maybeSingle();

    if (fetchError) {
        throw new Error(fetchError.message);
    }

    if (existing) {
        const providers = authUser.app_metadata?.providers || [];
        const hasEmailProvider =
            providers.includes("email") ||
            authUser.app_metadata?.provider === "email";
        return {
            ...existing,
            auth_provider: authUser.app_metadata?.provider || "email",
            has_password: hasEmailProvider,
        };
    }

    const email = authUser.email || "";
    const meta = authUser.user_metadata || {};
    const baseUsername = (
        meta.username ||
        email.split("@")[0] ||
        "user"
    )
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "");

    const username =
        baseUsername.length >= 3
            ? `${baseUsername.slice(0, 35)}_${authUser.id.slice(0, 6)}`
            : `user_${authUser.id.slice(0, 8)}`;

    const fullName = (
        meta.full_name ||
        meta.name ||
        email.split("@")[0] ||
        "User"
    ).slice(0, 100);

    const preferredLanguage = ["vi", "en", "th", "lo"].includes(
        meta.preferred_language
    )
        ? meta.preferred_language
        : "vi";

    const { data: created, error: insertError } = await supabase
        .from("users")
        .upsert(
            {
                user_id: authUser.id,
                username,
                full_name: fullName,
                email,
                preferred_language: preferredLanguage,
                avatar_url: meta.avatar_url || meta.picture || null,
            },
            { onConflict: "user_id" }
        )
        .select("*")
        .single();

    if (insertError) {
        throw new Error(insertError.message);
    }

    await supabase
        .from("user_settings")
        .upsert({ user_id: authUser.id }, { onConflict: "user_id" });

    const providers = authUser.app_metadata?.providers || [];
    const hasEmailProvider =
        providers.includes("email") ||
        authUser.app_metadata?.provider === "email";

    return {
        ...created,
        auth_provider: authUser.app_metadata?.provider || "email",
        has_password: hasEmailProvider,
    };
};

let recurringProcessedForUser = null;

const triggerDueRecurring = (userId) => {
    if (!userId || recurringProcessedForUser === userId) return;
    recurringProcessedForUser = userId;
    Promise.resolve(
        supabase.rpc("process_due_recurring_transactions")
    ).catch(() => {});
};

// Login with username or email and password via Supabase Auth
export const login = async (identifier, password) => {
    const trimmed = String(identifier || "").trim().toLowerCase();
    if (!trimmed) {
        throw new Error("Username or email is required.");
    }

    let emailToUse = trimmed;
    if (!trimmed.includes("@")) {
        const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
            "get_email_by_username",
            { p_username: trimmed }
        );

        if (rpcError || !resolvedEmail) {
            throw new Error("Invalid username or password.");
        }
        emailToUse = resolvedEmail;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password,
    });

    if (error) {
        throw new Error(error.message || "Login failed.");
    }

    triggerDueRecurring(data.user?.id);
    return ensureUserProfile(data.user);
};

// Login / Sign up with Google OAuth via Supabase Auth
export const loginWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: window.location.origin,
        },
    });

    if (error) {
        throw new Error(error.message || "Google sign-in failed.");
    }

    return data;
};

// Register with email and password via Supabase Auth
export const register = async (userData) => {
    const { data, error } = await supabase.auth.signUp({
        email: String(userData.email || "").trim().toLowerCase(),
        password: userData.password,
        options: {
            data: {
                username: String(userData.username || "").trim().toLowerCase(),
                full_name: String(userData.full_name || "").trim(),
                preferred_language: userData.preferred_language || "vi",
            },
        },
    });

    if (error) {
        throw new Error(error.message || "Registration failed.");
    }

    if (data.session && data.user) {
        return ensureUserProfile(data.user);
    }

    return data.user;
};

// Get authenticated user
export const getCurrentUser = async () => {
    const {
        data: { session },
        error,
    } = await supabase.auth.getSession();

    if (error || !session?.user) {
        return null;
    }

    triggerDueRecurring(session.user.id);
    return ensureUserProfile(session.user);
};

// Subscribe to auth state changes (useful for Google OAuth redirects & password recovery)
export const onAuthStateChange = (callback) => {
    return supabase.auth.onAuthStateChange(callback);
};

// Update authenticated user profile
export const updateProfile = async (profileData) => {
    const {
        data: { user: authUser },
        error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
        throw new Error("Not authenticated.");
    }

    const updates = {};
    if (profileData.full_name !== undefined) {
        updates.full_name = String(profileData.full_name).trim();
    }
    if (profileData.preferred_language !== undefined) {
        updates.preferred_language = profileData.preferred_language;
    }
    if (profileData.username !== undefined) {
        updates.username = String(profileData.username).trim().toLowerCase();
    }
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
        .from("users")
        .update(updates)
        .eq("user_id", authUser.id)
        .select("*")
        .single();

    if (error) {
        throw new Error(error.message || "Failed to update profile.");
    }

    await supabase.auth.updateUser({
        data: {
            full_name: data.full_name,
            preferred_language: data.preferred_language,
        },
    });

    return data;
};

// Request password reset email
export const requestPasswordReset = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
        String(email || "").trim().toLowerCase(),
        {
            redirectTo: `${window.location.origin}?mode=reset-password`,
        }
    );

    if (error) {
        throw new Error(
            error.message || "Failed to send password reset email."
        );
    }

    return {
        success: true,
        message:
            "If the email address is registered, a password reset link will be sent.",
    };
};

// Reset password (during Supabase PASSWORD_RECOVERY session)
export const resetPassword = async (_token, newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
    });

    if (error) {
        throw new Error(error.message || "Failed to reset password.");
    }

    return data;
};

// Logout
export const logout = async () => {
    recurringProcessedForUser = null;
    const { error } = await supabase.auth.signOut();
    if (error) {
        throw new Error(error.message || "Logout failed.");
    }
};
