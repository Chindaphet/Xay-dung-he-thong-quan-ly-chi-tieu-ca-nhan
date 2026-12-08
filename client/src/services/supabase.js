import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://gibwufyvgrfssaosqdkx.supabase.co";

const SUPABASE_ANON_KEY =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "sb_publishable_5FHl3kJu9KqMyk6URuNe9Q_CqhE-1PK";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
    },
});
