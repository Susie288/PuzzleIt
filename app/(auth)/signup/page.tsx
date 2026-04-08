"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react"

// ── NextAuth signIn ────────────────────────────────────────────────────────
// Imported from next-auth/react (client-side only).
// Each OAuth button calls signIn(provider, { callbackUrl }) which redirects
// the user to the provider's consent screen, then back to /dashboard.
import { signIn } from "next-auth/react"

export default function SignupPage() {
  const router = useRouter()
  const { signup } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // ── OAuth loading state ────────────────────────────────────────────────
  // Tracks which provider button is currently mid-redirect so we can show
  // a spinner on just that button. null = no OAuth action in progress.
  const [oauthLoading, setOauthLoading] = useState<
    "apple" | "google" | "facebook" | null
  >(null)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  })

  // ── Credentials sign-up ────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await signup(formData.name, formData.email, formData.password)
      router.push("/dashboard")
    } catch (error) {
      console.error("Signup failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // ── OAuth sign-in handler ──────────────────────────────────────────────
  // Sets oauthLoading so the correct button shows a spinner, then calls
  // NextAuth signIn(). The browser redirects away so the loading state
  // only needs to reset on error — success navigates away automatically.
  const handleOAuth = async (provider: "apple" | "google" | "facebook") => {
    setOauthLoading(provider)
    try {
      await signIn(provider, { callbackUrl: "/dashboard" })
    } catch (error) {
      console.error(`${provider} sign-in failed:`, error)
      setOauthLoading(null)
    }
  }

  // ── Spinner SVG — reused across all three OAuth buttons ───────────────
  const Spinner = () => (
    <svg
      className="h-5 w-5 animate-spin text-muted-foreground"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  )

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl bg-card p-8 shadow-xl shadow-primary/5">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Start Creating Puzzles
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload any image, build a puzzle, and share the fun
          </p>
        </div>

        {/* ── Credentials form ──────────────────────────────────────────────── */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          {/* Full Name */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-foreground">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="rounded-xl border-border bg-input pl-11 py-5"
                required
              />
            </div>
          </div>

          {/* Email */}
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

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="rounded-xl border-border bg-input pl-11 pr-11 py-5"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Must be at least 8 characters
            </p>
          </div>

          {/* Submit — Sunrise Coral gradient */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl py-6 text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-70"
            style={{
              background: "linear-gradient(to right, #FF5252, #FF8A65)",
              boxShadow: "0 4px 15px rgba(255, 82, 82, 0.25)",
            }}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        {/* ── Divider ───────────────────────────────────────────────────────── */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-card px-4 text-muted-foreground">Or sign up with</span>
            </div>
          </div>

          {/* ── OAuth buttons ──────────────────────────────────────────────────
              onClick → handleOAuth(provider) → signIn(provider, { callbackUrl })
              → browser redirects to provider consent screen
              → provider redirects back to /dashboard on success.

              All three buttons are disabled while any OAuth redirect is pending
              to prevent the user from clicking multiple providers at once.

              The loading button shows an animated spinner instead of its logo.
          ──────────────────────────────────────────────────────────────────── */}
          <div className="mt-6 grid grid-cols-3 gap-3">

            {/* ── Apple ──────────────────────────────────────────────────────── */}
            <Button
              type="button"
              variant="outline"
              disabled={oauthLoading !== null}
              onClick={() => handleOAuth("apple")}
              className="rounded-xl border-border py-5 disabled:opacity-60"
              aria-label="Sign up with Apple"
            >
              {oauthLoading === "apple" ? <Spinner /> : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.1 22C7.79 22.05 6.8 20.68 5.96 19.47C4.25 17 2.94 12.45 4.7 9.39C5.57 7.87 7.13 6.91 8.82 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z" />
                </svg>
              )}
            </Button>

            {/* ── Google ─────────────────────────────────────────────────────── */}
            <Button
              type="button"
              variant="outline"
              disabled={oauthLoading !== null}
              onClick={() => handleOAuth("google")}
              className="rounded-xl border-border py-5 disabled:opacity-60"
              aria-label="Sign up with Google"
            >
              {oauthLoading === "google" ? <Spinner /> : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
            </Button>

            {/* ── Facebook ───────────────────────────────────────────────────── */}
            <Button
              type="button"
              variant="outline"
              disabled={oauthLoading !== null}
              onClick={() => handleOAuth("facebook")}
              className="rounded-xl border-border py-5 disabled:opacity-60"
              aria-label="Sign up with Facebook"
            >
              {oauthLoading === "facebook" ? <Spinner /> : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              )}
            </Button>

          </div>
        </div>

        {/* ── Sign in link ──────────────────────────────────────────────────── */}
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium transition-colors hover:opacity-80"
            style={{ color: "#FF5252" }}
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}