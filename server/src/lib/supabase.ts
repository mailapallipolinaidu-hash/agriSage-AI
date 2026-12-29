import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";

/**
 * Server-side Supabase client initialized with the service role key.
 * NEVER expose this key to the browser. Always scope every query by
 * verified req.user.id to enforce strict tenant isolation.
 */
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
