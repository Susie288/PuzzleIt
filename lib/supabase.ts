import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: true,     // ← saves session to localStorage so it
                                //   survives page refreshes and tab closes
      autoRefreshToken: true,   // ← silently refreshes the JWT before it
                                //   expires so the user stays logged in
      detectSessionInUrl: true, // ← picks up the OAuth callback token from
                                //   the URL after Google/Facebook redirect
    },
  }
)