// ============================================================================
// Manju Boutique — Supabase Configuration
// Replace the placeholder values below with your Project URL and Anon Key
// from Supabase Dashboard -> Project Settings -> API.
// NEVER put your service_role key in frontend code!
// ============================================================================

const SUPABASE_URL = "https://fecmcgjralpnhqawypil.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AKITTFBiVofIjaZssI6Z6A_kQxlNQWj";

const isSupabaseConfigured =
  SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

window.supabaseClient =
  typeof supabase !== "undefined" && isSupabaseConfigured
    ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
