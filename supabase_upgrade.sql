-- ============================================================================
-- Devo - Supabase Upgrade Script (Safe & Idempotent)
-- Run this in Supabase Dashboard -> SQL Editor to apply:
--   1. Username Login RPC (get_email_by_username)
--   2. Gamification RLS hardening (read-only for client)
--   3. Automatic Recurring Transaction processor RPC
--   4. Default Categories & Payment Methods for new users
-- ============================================================================

-- 1. Username -> Email lookup RPC for login (safe, returns only email)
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

-- 2. Harden Gamification RLS (clients can read their own stats, cannot forge points)
DROP POLICY IF EXISTS "user_gamification_all_own" ON public.user_gamification;
DROP POLICY IF EXISTS "user_gamification_select_own" ON public.user_gamification;
CREATE POLICY "user_gamification_select_own"
    ON public.user_gamification FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_achievements_all_own" ON public.user_achievements;
DROP POLICY IF EXISTS "user_achievements_select_own" ON public.user_achievements;
CREATE POLICY "user_achievements_select_own"
    ON public.user_achievements FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_challenges_all_own" ON public.user_challenges;
DROP POLICY IF EXISTS "user_challenges_select_own" ON public.user_challenges;
CREATE POLICY "user_challenges_select_own"
    ON public.user_challenges FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_challenge_events_all_own" ON public.user_challenge_events;
DROP POLICY IF EXISTS "user_challenge_events_select_own" ON public.user_challenge_events;
CREATE POLICY "user_challenge_events_select_own"
    ON public.user_challenge_events FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.user_challenges uc
        WHERE uc.user_challenge_id = user_challenge_events.user_challenge_id
          AND uc.user_id = auth.uid()
    ));

DROP POLICY IF EXISTS "gamification_events_all_own" ON public.gamification_events;
DROP POLICY IF EXISTS "gamification_events_select_own" ON public.gamification_events;
CREATE POLICY "gamification_events_select_own"
    ON public.gamification_events FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "gamification_point_logs_all_own" ON public.gamification_point_logs;
DROP POLICY IF EXISTS "gamification_point_logs_select_own" ON public.gamification_point_logs;
CREATE POLICY "gamification_point_logs_select_own"
    ON public.gamification_point_logs FOR SELECT
    USING (auth.uid() = user_id);

-- 3. Recurring Transactions Auto-Processor RPC (runs for the authenticated user)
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
                user_id,
                category_id,
                payment_method_id,
                type,
                amount,
                description,
                transaction_date,
                recurring_id,
                recurring_occurrence_date
            ) VALUES (
                rec.user_id,
                rec.category_id,
                rec.payment_method_id,
                rec.type,
                rec.amount,
                rec.description,
                v_next_date,
                rec.recurring_id,
                v_next_date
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

-- 4. Update handle_new_user() trigger to also seed default categories & payment methods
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

    -- Seed default categories
    INSERT INTO public.categories (user_id, name, type, color, icon, is_default)
    VALUES
        (NEW.id, 'Salary', 'income', '#24a77a', 'wallet', true),
        (NEW.id, 'Food & Dining', 'expense', '#e45d76', 'utensils', true),
        (NEW.id, 'Transportation', 'expense', '#3b82f6', 'car', true),
        (NEW.id, 'Bills & Utilities', 'expense', '#e7a23b', 'zap', true),
        (NEW.id, 'Shopping', 'expense', '#7652d5', 'shopping-bag', true)
    ON CONFLICT (user_id, name, type) DO NOTHING;

    -- Seed default payment methods
    INSERT INTO public.payment_methods (user_id, name, type)
    VALUES
        (NEW.id, 'Cash', 'cash'),
        (NEW.id, 'Bank Transfer', 'bank_transfer'),
        (NEW.id, 'E-Wallet', 'e_wallet')
    ON CONFLICT (user_id, name) DO NOTHING;

    RETURN NEW;
END;
$$;


-- 5. Support Tickets table for Help Center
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

ALTER TABLE public.support_tickets
    ADD COLUMN IF NOT EXISTS admin_reply text;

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
