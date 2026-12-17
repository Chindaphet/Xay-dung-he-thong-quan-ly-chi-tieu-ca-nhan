-- ============================================================================
-- Devo - Personal Expense Management System
-- Supabase PostgreSQL Schema + Row Level Security (RLS) + Auth Sync Trigger
-- Run this script once in Supabase Dashboard -> SQL Editor
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. USERS (Linked 1:1 with Supabase auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username character varying(50) NOT NULL UNIQUE,
    full_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL UNIQUE,
    password_hash text,
    preferred_language character varying(5) DEFAULT 'vi' NOT NULL,
    avatar_url text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_preferred_language CHECK (preferred_language IN ('vi', 'en', 'th', 'lo'))
);

-- ----------------------------------------------------------------------------
-- 2. USER SETTINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_settings (
    setting_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL UNIQUE REFERENCES public.users(user_id) ON DELETE CASCADE,
    theme character varying(20) DEFAULT 'system' NOT NULL,
    currency character varying(10) DEFAULT 'VND' NOT NULL,
    number_format character varying(20) DEFAULT 'vi-VN' NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_user_settings_currency CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT ck_user_settings_number_format CHECK (number_format IN ('vi-VN', 'en-US')),
    CONSTRAINT ck_user_settings_theme CHECK (theme IN ('light', 'dark', 'system'))
);

-- ----------------------------------------------------------------------------
-- 3. CATEGORIES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
    category_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    name character varying(100) NOT NULL,
    type character varying(10) NOT NULL,
    color character varying(7),
    icon character varying(50),
    is_default boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_categories_type CHECK (type IN ('income', 'expense')),
    CONSTRAINT uq_categories_id_user UNIQUE (category_id, user_id),
    CONSTRAINT uq_categories_user_id UNIQUE (user_id, category_id),
    CONSTRAINT uq_categories_user_name_type UNIQUE (user_id, name, type)
);

-- ----------------------------------------------------------------------------
-- 4. PAYMENT METHODS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_methods (
    payment_method_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    name character varying NOT NULL,
    type character varying NOT NULL,
    icon character varying(20),
    color character varying(20),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_payment_methods_type CHECK (type IN ('cash', 'bank_transfer', 'credit_card', 'debit_card', 'e_wallet', 'other')),
    CONSTRAINT uq_payment_methods_user_id UNIQUE (user_id, payment_method_id),
    CONSTRAINT uq_payment_methods_user_name UNIQUE (user_id, name)
);

ALTER TABLE public.payment_methods
    ADD COLUMN IF NOT EXISTS icon character varying(20),
    ADD COLUMN IF NOT EXISTS color character varying(20);

-- ----------------------------------------------------------------------------
-- 5. BUDGETS & BUDGET CATEGORIES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.budgets (
    budget_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    budget_month date NOT NULL,
    total_amount numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_budgets_month CHECK (EXTRACT(day FROM budget_month) = 1),
    CONSTRAINT chk_budgets_total_amount CHECK (total_amount > 0),
    CONSTRAINT uq_budgets_id_user UNIQUE (budget_id, user_id),
    CONSTRAINT uq_budgets_user_month UNIQUE (user_id, budget_month)
);

CREATE TABLE IF NOT EXISTS public.budget_categories (
    budget_category_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    budget_id uuid NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    amount numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_budget_categories_amount CHECK (amount > 0),
    CONSTRAINT uq_budget_categories_category UNIQUE (budget_id, category_id),
    CONSTRAINT fk_budget_categories_budget_user FOREIGN KEY (budget_id, user_id) REFERENCES public.budgets(budget_id, user_id) ON DELETE CASCADE,
    CONSTRAINT fk_budget_categories_category_user FOREIGN KEY (category_id, user_id) REFERENCES public.categories(category_id, user_id) ON DELETE RESTRICT
);

-- ----------------------------------------------------------------------------
-- 6. RECURRING TRANSACTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
    recurring_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    category_id uuid NOT NULL,
    payment_method_id uuid,
    type character varying(10) NOT NULL,
    amount numeric(15,2) NOT NULL,
    description text,
    frequency character varying(20) NOT NULL,
    start_date date NOT NULL,
    end_date date,
    next_due_date date NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_recurring_amount CHECK (amount > 0),
    CONSTRAINT ck_recurring_frequency CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
    CONSTRAINT ck_recurring_dates CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT ck_recurring_type CHECK (type IN ('income', 'expense')),
    CONSTRAINT uq_recurring_user_id UNIQUE (user_id, recurring_id),
    CONSTRAINT fk_recurring_user_category FOREIGN KEY (user_id, category_id) REFERENCES public.categories(user_id, category_id) ON DELETE RESTRICT,
    CONSTRAINT fk_recurring_user_payment_method FOREIGN KEY (user_id, payment_method_id) REFERENCES public.payment_methods(user_id, payment_method_id) ON DELETE RESTRICT
);

-- ----------------------------------------------------------------------------
-- 7. TRANSACTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
    transactions_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    category_id uuid NOT NULL,
    payment_method_id uuid,
    type character varying(10) NOT NULL,
    amount numeric(15,2) NOT NULL,
    description text,
    transaction_date date DEFAULT CURRENT_DATE NOT NULL,
    recurring_id uuid,
    recurring_occurrence_date date,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT ck_transactions_amount CHECK (amount > 0),
    CONSTRAINT ck_transaction_recurring CHECK (
        (recurring_id IS NULL AND recurring_occurrence_date IS NULL)
        OR (recurring_id IS NOT NULL AND recurring_occurrence_date IS NOT NULL)
    ),
    CONSTRAINT ck_transactions_type CHECK (type IN ('income', 'expense')),
    CONSTRAINT uq_recurring_occurrence UNIQUE (recurring_id, recurring_occurrence_date),
    CONSTRAINT fk_transactions_user_category FOREIGN KEY (user_id, category_id) REFERENCES public.categories(user_id, category_id) ON DELETE RESTRICT,
    CONSTRAINT fk_transactions_user_payment_method FOREIGN KEY (user_id, payment_method_id) REFERENCES public.payment_methods(user_id, payment_method_id) ON DELETE RESTRICT,
    CONSTRAINT fk_transactions_user_recurring FOREIGN KEY (user_id, recurring_id) REFERENCES public.recurring_transactions(user_id, recurring_id) ON DELETE RESTRICT
);

-- ----------------------------------------------------------------------------
-- 8. GAMIFICATION TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.achievements (
    achievement_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name character varying(100) NOT NULL UNIQUE,
    description text NOT NULL,
    icon character varying(100) NOT NULL,
    points_reward integer DEFAULT 0 NOT NULL,
    requirement_type character varying(50) NOT NULL,
    requirement_value integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_achievement_points CHECK (points_reward >= 0),
    CONSTRAINT ck_achievement_requirement CHECK (requirement_value >= 1)
);

CREATE TABLE IF NOT EXISTS public.challenges (
    challenge_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name character varying(150) NOT NULL,
    description text NOT NULL,
    challenge_type character varying(50) NOT NULL,
    requirement_value integer DEFAULT 1 NOT NULL,
    points_reward integer DEFAULT 0 NOT NULL,
    start_date date,
    end_date date,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_challenge_dates CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),
    CONSTRAINT ck_challenge_points CHECK (points_reward >= 0),
    CONSTRAINT ck_challenge_requirement CHECK (requirement_value >= 1)
);

CREATE TABLE IF NOT EXISTS public.user_gamification (
    user_gamification_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL UNIQUE REFERENCES public.users(user_id) ON DELETE CASCADE,
    total_points integer DEFAULT 0 NOT NULL,
    current_level integer DEFAULT 1 NOT NULL,
    current_streak integer DEFAULT 0 NOT NULL,
    longest_streak integer DEFAULT 0 NOT NULL,
    last_activity_date date,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_gamification_current_streak CHECK (current_streak >= 0),
    CONSTRAINT ck_gamification_level CHECK (current_level >= 1),
    CONSTRAINT ck_gamification_longest_streak CHECK (longest_streak >= 0),
    CONSTRAINT ck_gamification_points CHECK (total_points >= 0)
);

CREATE TABLE IF NOT EXISTS public.user_achievements (
    user_achievement_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    achievement_id uuid NOT NULL REFERENCES public.achievements(achievement_id) ON DELETE CASCADE,
    unlocked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_user_achievement UNIQUE (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS public.user_challenges (
    user_challenge_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    challenge_id uuid NOT NULL REFERENCES public.challenges(challenge_id) ON DELETE CASCADE,
    current_progress integer DEFAULT 0 NOT NULL,
    status character varying(20) DEFAULT 'in_progress' NOT NULL,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT uq_user_challenge UNIQUE (user_id, challenge_id),
    CONSTRAINT ck_user_challenge_progress CHECK (current_progress >= 0),
    CONSTRAINT ck_user_challenge_status CHECK (status IN ('in_progress', 'completed', 'expired'))
);

CREATE TABLE IF NOT EXISTS public.gamification_events (
    event_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    event_type character varying(50) NOT NULL,
    reference_id uuid,
    event_key character varying(150) NOT NULL UNIQUE,
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    status character varying DEFAULT 'pending' NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    available_at timestamp with time zone DEFAULT now() NOT NULL,
    processed_at timestamp with time zone,
    last_error text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    lease_token uuid,
    lease_expires_at timestamp with time zone,
    CONSTRAINT ck_attempts CHECK (attempts >= 0),
    CONSTRAINT ck_status CHECK (status IN ('pending', 'processing', 'processed', 'failed'))
);

CREATE TABLE IF NOT EXISTS public.user_challenge_events (
    user_challenge_event_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_challenge_id uuid NOT NULL REFERENCES public.user_challenges(user_challenge_id) ON DELETE CASCADE,
    event_id uuid NOT NULL REFERENCES public.gamification_events(event_id) ON DELETE CASCADE,
    progress_amount integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_progress_amount CHECK (progress_amount > 0)
);

CREATE TABLE IF NOT EXISTS public.gamification_point_logs (
    point_log_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    points_change integer NOT NULL,
    event_type character varying(50) NOT NULL,
    reference_id uuid,
    idempotency_key character varying(150) NOT NULL UNIQUE,
    description text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_point_logs_points CHECK (points_change > 0)
);

-- ----------------------------------------------------------------------------
-- 9. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_budget_categories_budget ON public.budget_categories (budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_categories_category ON public.budget_categories (category_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON public.budgets (user_id, budget_month);
CREATE INDEX IF NOT EXISTS idx_gamification_events_pending ON public.gamification_events (status, available_at);
CREATE INDEX IF NOT EXISTS idx_gamification_events_user ON public.gamification_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gamification_point_logs_user ON public.gamification_point_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recurring_user_next_due ON public.recurring_transactions (user_id, next_due_date);
CREATE INDEX IF NOT EXISTS idx_transactions_budget_lookup ON public.transactions (user_id, category_id, transaction_date) WHERE (deleted_at IS NULL AND type = 'expense');
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions (category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_payment_method ON public.transactions (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_transactions_recurring ON public.transactions (recurring_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON public.transactions (user_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_user_type_date ON public.transactions (user_id, type, transaction_date);
CREATE INDEX IF NOT EXISTS idx_user_challenge_events_event ON public.user_challenge_events (event_id);

-- ----------------------------------------------------------------------------
-- 10. AUTO-CREATE PROFILE, SETTINGS & GAMIFICATION ON SIGNUP / GOOGLE OAUTH
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    base_username text;
    final_username text;
    display_name text;
    lang text;
BEGIN
    base_username := regexp_replace(
        lower(coalesce(
            NEW.raw_user_meta_data->>'username',
            split_part(NEW.email, '@', 1),
            'user'
        )),
        '[^a-z0-9_]',
        '',
        'g'
    );

    IF length(base_username) < 3 THEN
        base_username := 'user_' || substr(replace(NEW.id::text, '-', ''), 1, 6);
    END IF;

    final_username := left(base_username, 40);
    IF EXISTS (SELECT 1 FROM public.users WHERE username = final_username) THEN
        final_username := left(base_username, 35) || '_' || substr(replace(NEW.id::text, '-', ''), 1, 6);
    END IF;

    display_name := coalesce(
        nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
        nullif(trim(NEW.raw_user_meta_data->>'name'), ''),
        split_part(NEW.email, '@', 1),
        'User'
    );

    lang := coalesce(NEW.raw_user_meta_data->>'preferred_language', 'vi');
    IF lang NOT IN ('vi', 'en', 'th', 'lo') THEN
        lang := 'vi';
    END IF;

    INSERT INTO public.users (
        user_id,
        username,
        full_name,
        email,
        preferred_language,
        avatar_url
    ) VALUES (
        NEW.id,
        final_username,
        left(display_name, 100),
        NEW.email,
        lang,
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_gamification (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.categories (user_id, name, type, color, icon, is_default)
    VALUES
        (NEW.id, 'Salary', 'income', '#24a77a', 'wallet', true),
        (NEW.id, 'Food & Dining', 'expense', '#e45d76', 'utensils', true),
        (NEW.id, 'Transportation', 'expense', '#3b82f6', 'car', true),
        (NEW.id, 'Bills & Utilities', 'expense', '#e7a23b', 'zap', true),
        (NEW.id, 'Shopping', 'expense', '#7652d5', 'shopping-bag', true)
    ON CONFLICT (user_id, name, type) DO NOTHING;

    INSERT INTO public.payment_methods (user_id, name, type)
    VALUES
        (NEW.id, 'Cash', 'cash'),
        (NEW.id, 'Bank Transfer', 'bank_transfer'),
        (NEW.id, 'E-Wallet', 'e_wallet')
    ON CONFLICT (user_id, name) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_gamification ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenge_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification_point_logs ENABLE ROW LEVEL SECURITY;

-- Users
DROP POLICY IF EXISTS "users_select_own" ON public.users;
CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
CREATE POLICY "users_insert_own" ON public.users FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "users_update_own" ON public.users;
CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User Settings
DROP POLICY IF EXISTS "user_settings_all_own" ON public.user_settings;
CREATE POLICY "user_settings_all_own" ON public.user_settings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Categories
DROP POLICY IF EXISTS "categories_all_own" ON public.categories;
CREATE POLICY "categories_all_own" ON public.categories FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Payment Methods
DROP POLICY IF EXISTS "payment_methods_all_own" ON public.payment_methods;
CREATE POLICY "payment_methods_all_own" ON public.payment_methods FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Budgets
DROP POLICY IF EXISTS "budgets_all_own" ON public.budgets;
CREATE POLICY "budgets_all_own" ON public.budgets FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Budget Categories
DROP POLICY IF EXISTS "budget_categories_all_own" ON public.budget_categories;
CREATE POLICY "budget_categories_all_own" ON public.budget_categories FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Recurring Transactions
DROP POLICY IF EXISTS "recurring_transactions_all_own" ON public.recurring_transactions;
CREATE POLICY "recurring_transactions_all_own" ON public.recurring_transactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Transactions
DROP POLICY IF EXISTS "transactions_all_own" ON public.transactions;
CREATE POLICY "transactions_all_own" ON public.transactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Public Read Catalogs
DROP POLICY IF EXISTS "achievements_select_authenticated" ON public.achievements;
CREATE POLICY "achievements_select_authenticated" ON public.achievements FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "challenges_select_authenticated" ON public.challenges;
CREATE POLICY "challenges_select_authenticated" ON public.challenges FOR SELECT TO authenticated USING (true);

-- User Gamification (Read-only for clients to prevent tampering)
DROP POLICY IF EXISTS "user_gamification_all_own" ON public.user_gamification;
DROP POLICY IF EXISTS "user_gamification_select_own" ON public.user_gamification;
CREATE POLICY "user_gamification_select_own" ON public.user_gamification FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_achievements_all_own" ON public.user_achievements;
DROP POLICY IF EXISTS "user_achievements_select_own" ON public.user_achievements;
CREATE POLICY "user_achievements_select_own" ON public.user_achievements FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_challenges_all_own" ON public.user_challenges;
DROP POLICY IF EXISTS "user_challenges_select_own" ON public.user_challenges;
CREATE POLICY "user_challenges_select_own" ON public.user_challenges FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_challenge_events_all_own" ON public.user_challenge_events;
DROP POLICY IF EXISTS "user_challenge_events_select_own" ON public.user_challenge_events;
CREATE POLICY "user_challenge_events_select_own" ON public.user_challenge_events FOR SELECT
USING (EXISTS (
    SELECT 1 FROM public.user_challenges uc
    WHERE uc.user_challenge_id = user_challenge_events.user_challenge_id
      AND uc.user_id = auth.uid()
));

DROP POLICY IF EXISTS "gamification_events_all_own" ON public.gamification_events;
DROP POLICY IF EXISTS "gamification_events_select_own" ON public.gamification_events;
CREATE POLICY "gamification_events_select_own" ON public.gamification_events FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "gamification_point_logs_all_own" ON public.gamification_point_logs;
DROP POLICY IF EXISTS "gamification_point_logs_select_own" ON public.gamification_point_logs;
CREATE POLICY "gamification_point_logs_select_own" ON public.gamification_point_logs FOR SELECT USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 12. RPC FUNCTIONS (Username Login & Recurring Auto-Processor)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_email_by_username(p_username text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    found_email text;
BEGIN
    SELECT email INTO found_email
    FROM public.users
    WHERE lower(username) = lower(trim(p_username))
    LIMIT 1;
    RETURN found_email;
END;
$$;

REVOKE ALL ON FUNCTION public.get_email_by_username(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_email_by_username(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.process_due_recurring_transactions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    rec record;
    v_next_date date;
    v_inserted integer := 0;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN 0;
    END IF;

    FOR rec IN
        SELECT *
        FROM public.recurring_transactions
        WHERE user_id = v_user_id
          AND is_active = true
          AND next_due_date <= CURRENT_DATE
    LOOP
        v_next_date := rec.next_due_date;

        WHILE v_next_date <= CURRENT_DATE AND (rec.end_date IS NULL OR v_next_date <= rec.end_date) LOOP
            INSERT INTO public.transactions (
                user_id, category_id, payment_method_id, type, amount,
                original_currency, original_amount, exchange_rate,
                description, transaction_date, recurring_id, recurring_occurrence_date
            ) VALUES (
                rec.user_id, rec.category_id, rec.payment_method_id, rec.type, rec.amount,
                'VND', rec.amount, 1,
                rec.description, v_next_date, rec.recurring_id, v_next_date
            )
            ON CONFLICT (recurring_id, recurring_occurrence_date) DO NOTHING;

            IF FOUND THEN
                v_inserted := v_inserted + 1;
            END IF;

            IF rec.frequency = 'daily' THEN
                v_next_date := (v_next_date + INTERVAL '1 day')::date;
            ELSIF rec.frequency = 'weekly' THEN
                v_next_date := (v_next_date + INTERVAL '7 days')::date;
            ELSIF rec.frequency = 'monthly' THEN
                v_next_date := (v_next_date + INTERVAL '1 month')::date;
            ELSIF rec.frequency = 'yearly' THEN
                v_next_date := (v_next_date + INTERVAL '1 year')::date;
            ELSE
                EXIT;
            END IF;
        END LOOP;

        UPDATE public.recurring_transactions
        SET
            next_due_date = v_next_date,
            is_active = CASE
                WHEN rec.end_date IS NOT NULL AND v_next_date > rec.end_date THEN false
                ELSE is_active
            END
        WHERE recurring_id = rec.recurring_id;
    END LOOP;

    RETURN v_inserted;
END;
$$;

REVOKE ALL ON FUNCTION public.process_due_recurring_transactions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_due_recurring_transactions() TO authenticated;


-- ----------------------------------------------------------------------------
-- 13. SUPPORT TICKETS (Help Center)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.support_tickets (
    ticket_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    topic character varying(30) DEFAULT 'general' NOT NULL,
    subject character varying(120) NOT NULL,
    message text NOT NULL,
    status character varying(20) DEFAULT 'open' NOT NULL,
    admin_reply text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_support_ticket_status CHECK (status IN ('open', 'in_progress', 'resolved'))
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON public.support_tickets (user_id, created_at DESC);

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "support_tickets_all_own" ON public.support_tickets;
DROP POLICY IF EXISTS "support_tickets_select_own" ON public.support_tickets;
DROP POLICY IF EXISTS "support_tickets_insert_own" ON public.support_tickets;

CREATE POLICY "support_tickets_select_own"
    ON public.support_tickets FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "support_tickets_insert_own"
    ON public.support_tickets FOR INSERT
    WITH CHECK (auth.uid() = user_id);


-- ----------------------------------------------------------------------------
-- 14. AVATAR STORAGE (Profile Photos: JPG/PNG/WebP <= 2 MB)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "avatars_select_own" ON storage.objects;
CREATE POLICY "avatars_select_own" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_insert_own" ON storage.objects;
CREATE POLICY "avatars_insert_own" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_update_own" ON storage.objects;
CREATE POLICY "avatars_update_own" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
    WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "avatars_delete_own" ON storage.objects;
CREATE POLICY "avatars_delete_own" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);


-- ----------------------------------------------------------------------------
-- 15. MULTI-CURRENCY SUPPORT (Per-User Active Currencies & Original Amounts)
-- ----------------------------------------------------------------------------
ALTER TABLE public.user_settings
    ADD COLUMN IF NOT EXISTS enabled_currencies text[] NOT NULL DEFAULT ARRAY['VND'];

ALTER TABLE public.user_settings
    ADD COLUMN IF NOT EXISTS palette character varying(20) NOT NULL DEFAULT 'violet';

ALTER TABLE public.recurring_transactions
    ADD COLUMN IF NOT EXISTS original_currency character varying(10) NOT NULL DEFAULT 'VND',
    ADD COLUMN IF NOT EXISTS original_amount numeric(15,2);

ALTER TABLE public.user_settings
    DROP CONSTRAINT IF EXISTS ck_user_settings_currency,
    DROP CONSTRAINT IF EXISTS ck_user_settings_enabled_currencies;

ALTER TABLE public.user_settings
    ADD CONSTRAINT ck_user_settings_currency
        CHECK (currency ~ '^[A-Z]{3}$'),
    ADD CONSTRAINT ck_user_settings_enabled_currencies
        CHECK (cardinality(enabled_currencies) >= 1);

ALTER TABLE public.transactions
    ADD COLUMN IF NOT EXISTS original_currency character varying(10) NOT NULL DEFAULT 'VND';

ALTER TABLE public.transactions
    ADD COLUMN IF NOT EXISTS original_amount numeric(15,2);

ALTER TABLE public.transactions
    ADD COLUMN IF NOT EXISTS exchange_rate numeric(18,6) NOT NULL DEFAULT 1;

UPDATE public.transactions
SET original_amount = amount
WHERE original_amount IS NULL;

DO $$
BEGIN
    ALTER TABLE public.transactions
        DROP CONSTRAINT IF EXISTS ck_transactions_original_currency;
    ALTER TABLE public.transactions
        ADD CONSTRAINT ck_transactions_original_currency
        CHECK (original_currency ~ '^[A-Z]{3}$');

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ck_transactions_original_amount'
    ) THEN
        ALTER TABLE public.transactions
            ADD CONSTRAINT ck_transactions_original_amount
            CHECK (original_amount IS NULL OR original_amount > 0);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ck_transactions_exchange_rate'
    ) THEN
        ALTER TABLE public.transactions
            ADD CONSTRAINT ck_transactions_exchange_rate
            CHECK (exchange_rate > 0);
    END IF;
END $$;


-- ----------------------------------------------------------------------------
-- 16. SAVINGS GOALS (Personal Target Tracking)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.savings_goals (
    goal_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    name character varying(120) NOT NULL,
    target_amount numeric(15,2) NOT NULL,
    current_amount numeric(15,2) DEFAULT 0 NOT NULL,
    currency character varying(10) DEFAULT 'VND' NOT NULL,
    target_date date,
    icon character varying(20) DEFAULT 'target',
    color character varying(20) DEFAULT '#2563eb',
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ck_savings_goals_target CHECK (target_amount > 0),
    CONSTRAINT ck_savings_goals_current CHECK (current_amount >= 0),
    CONSTRAINT ck_savings_goals_currency CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE INDEX IF NOT EXISTS idx_savings_goals_user ON public.savings_goals (user_id, created_at DESC);

ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "savings_goals_all_own" ON public.savings_goals;
CREATE POLICY "savings_goals_all_own"
    ON public.savings_goals FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
