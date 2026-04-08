import NextAuth from "next-auth"
import GoogleProvider   from "next-auth/providers/google"
import AppleProvider    from "next-auth/providers/apple"
import FacebookProvider from "next-auth/providers/facebook"

const handler = NextAuth({
  providers: [

    // ── Google OAuth ────────────────────────────────────────────────────────
    // Keys from: console.cloud.google.com → APIs & Services → Credentials
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // ── Apple OAuth ─────────────────────────────────────────────────────────
    // Keys from: developer.apple.com → Certificates, IDs & Profiles → Keys
    AppleProvider({
      clientId:     process.env.APPLE_ID!,
      clientSecret: process.env.APPLE_SECRET!,
    }),

    // ── Facebook OAuth ──────────────────────────────────────────────────────
    // Keys from: developers.facebook.com → My Apps → Create App
    // Previously missing — added using the dedicated Facebook provider
    FacebookProvider({
      clientId:     process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),

  ],

  // ── Custom auth pages ───────────────────────────────────────────────────
  // Prevents NextAuth from showing its own default login UI.
  // All auth flows route through your custom /login page instead.
  pages: {
    signIn: "/login",
  },

  callbacks: {

    // ── session ─────────────────────────────────────────────────────────────
    // Passes the session object through unchanged.
    // Extend this later to attach user ID or role to the session if needed.
    async session({ session, token }) {
      return session
    },

    // ── redirect ─────────────────────────────────────────────────────────────
    // Forces all successful logins → /dashboard regardless of where
    // the user was before signing in. Remove this if you want NextAuth
    // to honour the `callbackUrl` passed by each signIn() call instead.
    async redirect() {
      return "/dashboard"
    },

  },
})

// ── Export ──────────────────────────────────────────────────────────────────
// Next.js App Router requires both GET and POST to be exported from route.ts.
// GET  handles the OAuth redirect callback from providers.
// POST handles the sign-in / sign-out form submissions.
export { handler as GET, handler as POST }