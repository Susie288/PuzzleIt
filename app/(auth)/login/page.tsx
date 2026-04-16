"use client"

// ── Imports ────────────────────────────────────────────────────────────────
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
// ↑ signIn from next-auth/react has been removed — OAuth is now handled
//   entirely through Supabase via the useAuth() hook below.
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { Eye, EyeOff, Mail, Lock } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()

  // ── Pull all auth methods from Supabase auth context ──────────────────
  // login()            → email + password via supabase.auth.signInWithPassword()
  // loginWithGoogle()  → OAuth redirect via supabase.auth.signInWithOAuth()
  // loginWithFacebook/Apple → same OAuth flow for their respective providers
  const { login, loginWithGoogle, loginWithFacebook, loginWithApple } = useAuth()

  // ── UI state ──────────────────────────────────────────────────────────────
  // isLoading    → true while email/password login request is in flight
  const [isLoading, setIsLoading] = useState(false)

  // oauthLoading → tracks which OAuth button was clicked so only that
  //                button shows a spinner; null means no flow is active
  const [oauthLoading, setOauthLoading] = useState<"apple" | "google" | "facebook" | null>(null)

  // showPassword → toggles the password field between hidden and visible
  const [showPassword, setShowPassword] = useState(false)

  // error → displays a user-friendly message on login failure
  const [error, setError] = useState<string | null>(null)

  // formData → controlled inputs kept in sync with the form fields
  const [formData, setFormData] = useState({ email: "", password: "" })

  // ── Email / Password submit ───────────────────────────────────────────────
  // Calls Supabase signInWithPassword() via the auth context.
  // On success, navigates to /dashboard.
  // On failure, shows the error message returned by Supabase.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      await login(formData.email, formData.password)
      router.push("/dashboard")
    } catch (err) {
      // auth-context throws user-friendly messages — display them directly
      setError(err instanceof Error ? err.message : "Login failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // ── OAuth handler ─────────────────────────────────────────────────────────
  // Calls the matching Supabase OAuth method from auth-context.
  // Each method calls supabase.auth.signInWithOAuth() which redirects
  // the user to the provider's consent screen, then back to /dashboard.
  // Note: setOauthLoading(null) in finally only runs if the call throws
  // before redirecting — on success the page navigates away entirely.
  const handleOAuth = async (provider: "google" ) => {
    setOauthLoading(provider)
    setError(null)
    try {
      if (provider === "google")   await loginWithGoogle()
      
    
    } catch (err) {
      setError(err instanceof Error ? err.message : `${provider} sign-in failed.`)
      setOauthLoading(null)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl bg-card p-8 shadow-xl shadow-primary/5">

        {/* ── Heading ───────────────────────────────────────────────────────── */}
        <div className="text-center">
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Welcome Back to Your Memories
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every photo tells a story
          </p>
        </div>

        {/* ── Error banner ───────────────────────────────────────────────────
            Shown when either email/password or OAuth login fails.
            Hidden by default (error is null).
        ──────────────────────────────────────────────────────────────────── */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
            {error}
          </div>
        )}

        {/* ── Email / Password form ──────────────────────────────────────────
            Controlled form — every keystroke updates formData state.
            Submitted via handleSubmit which calls Supabase directly.
        ──────────────────────────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          {/* Email field */}
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="rounded-xl border-border bg-input pl-11 py-5"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="rounded-xl border-border bg-input pl-11 pr-11 py-5"
                required
              />
              {/* Show/hide toggle — type="button" prevents accidental form submit */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Forgot password link */}
          <div className="flex items-center justify-end">
            <Link
              href="/forgot-password"
              className="text-sm text-primary transition-colors hover:text-primary/80"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Submit button — disabled while loading to prevent double-submit */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-gradient-to-r from-[#FF5252] to-[#FF8A65] py-6 text-white shadow-lg shadow-[#FF5252]/25 transition-all hover:shadow-xl hover:shadow-[#FF5252]/30 focus:shadow-xl focus:shadow-[#FF5252]/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        {/* ── Divider ───────────────────────────────────────────────────────── */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-card px-4 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          {/* ── OAuth buttons ──────────────────────────────────────────────────
              Each button calls handleOAuth() with its provider name.
              All three disable while any OAuth flow is active to prevent
              triggering two providers simultaneously.
              Only the clicked button shows a spinner — the others just dim.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="mt-6 grid grid-cols-3 gap-3">

         
            

            {/* Google */}
            <Button
              type="button"
              variant="outline"
              disabled={oauthLoading !== null}
              onClick={() => handleOAuth("google")}
              className="rounded-xl border-border py-5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {oauthLoading === "google" ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
              ) : (
                // Official Google G logo — uses brand colours per Google guidelines
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
            </Button>

          
          
          </div>
        </div>

        {/* ── Sign up link ───────────────────────────────────────────────────── */}
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {"Don't have an account? "}
          <Link href="/signup" className="text-primary transition-colors hover:text-primary/80">
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  )
}