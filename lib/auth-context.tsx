"use client"

// ── Auth Context — Supabase Auth ───────────────────────────────────────────
// Single source of truth for all authentication in the app.
// Handles both email/password AND OAuth (Google, Facebook, Apple)
// entirely through Supabase — NextAuth has been removed.
//
// Methods available via useAuth():
//   login()           → email + password sign in
//   signup()          → create a new account
//   logout()          → sign out and clear session
//   resetPassword()   → send a password reset email
//   loginWithGoogle() → OAuth via Google
//   loginWithFacebook()→ OAuth via Facebook
//   loginWithApple()  → OAuth via Apple
//
// Session is restored automatically on mount via getSession() +
// onAuthStateChange(), so the user stays logged in across refreshes.

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase } from "@/lib/supabase"
import type { Session } from "@supabase/supabase-js"

// ── Types ──────────────────────────────────────────────────────────────────
// User shape kept identical to the original so no call sites break.
interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  // ── OAuth methods ────────────────────────────────────────────────────────
  // Each one calls supabase.auth.signInWithOAuth() which redirects the user
  // to the provider's consent screen, then back to /dashboard on success.
  loginWithGoogle: () => Promise<void>
  loginWithFacebook: () => Promise<void>
  loginWithApple: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ── Helper: Supabase session → our User shape ──────────────────────────────
// Extracts the fields we need from a Supabase session/user object.
// `full_name` comes from user_metadata on email signup.
// `name` and `avatar_url` come from user_metadata on OAuth signup
// (Google/Facebook/Apple pass these automatically).
function sessionToUser(session: Session): User {
  const { id, email, user_metadata } = session.user
  return {
    id,
    email:  email ?? "",
    name:   user_metadata?.full_name ?? user_metadata?.name ?? email ?? "User",
    // ↑ full_name set on email signup, name set by OAuth providers
    avatar: user_metadata?.avatar_url,
  }
}

// ── Provider ───────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]           = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Restore session on mount ─────────────────────────────────────────────
  // getSession() reads the persisted session from Supabase's cookie/storage.
  // onAuthStateChange() keeps the context live — fires on login, logout,
  // token refresh, and OAuth callback redirects.
  useEffect(() => {
    // 1. Immediately read any existing session (handles page refresh)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session ? sessionToUser(session) : null)
      setIsLoading(false)
    })

    // 2. Stay in sync with future auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session ? sessionToUser(session) : null)
        setIsLoading(false)
      }
    )

    // Cleanup: unsubscribe when the provider unmounts
    return () => subscription.unsubscribe()
  }, [])

  // ── login ────────────────────────────────────────────────────────────────
  // Email + password sign in.
  // Throws a user-friendly message so the login form can display it directly.
  // onAuthStateChange() fires after success and updates user state.
  const login = async (email: string, password: string): Promise<void> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      if (error.message.includes("Invalid login credentials")) {
        throw new Error("Incorrect email or password. Please try again.")
      }
      throw new Error(error.message)
    }
  }

  // ── signup ───────────────────────────────────────────────────────────────
  // Creates a new Supabase Auth account.
  // `full_name` is stored in user_metadata so sessionToUser() can read it
  // on every subsequent session without an extra DB query.
  const signup = async (
    name: string,
    email: string,
    password: string
  ): Promise<void> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name }, // stored in auth.users.raw_user_meta_data
      },
    })
    if (error) {
      if (error.message.includes("already registered")) {
        throw new Error("An account with this email already exists. Try signing in.")
      }
      throw new Error(error.message)
    }
  }

  // ── logout ───────────────────────────────────────────────────────────────
  // Signs out and clears the Supabase session cookie.
  // onAuthStateChange() fires with session=null and sets user to null.
  const logout = async (): Promise<void> => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error("AuthContext: logout failed", error.message)
    }
  }

  // ── resetPassword ─────────────────────────────────────────────────────────
  // Sends a password reset email via Supabase.
  // The user clicks the link in the email and lands on /reset-password.
  // Update the redirectTo URL when deploying to production.
  const resetPassword = async (email: string): Promise<void> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw new Error(error.message)
  }

  // ── loginWithGoogle ───────────────────────────────────────────────────────
  // Redirects to Google's consent screen.
  // After the user approves, Google redirects back to Supabase, which then
  // redirects to /dashboard. onAuthStateChange() fires and sets the user.
  //
  // Prerequisites:
  //   1. Enable Google provider in Supabase → Authentication → Providers
  //   2. Add http://localhost:3000/dashboard to Supabase → Authentication
  //      → URL Configuration → Redirect URLs
  const loginWithGoogle = async (): Promise<void> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) throw new Error(error.message)
  }

  // ── loginWithFacebook ─────────────────────────────────────────────────────
  // Same flow as Google — redirects to Facebook's consent screen.
  //
  // Prerequisites:
  //   1. Enable Facebook provider in Supabase → Authentication → Providers
  //   2. Add your App ID + Secret from developers.facebook.com
  const loginWithFacebook = async (): Promise<void> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) throw new Error(error.message)
  }

  // ── loginWithApple ────────────────────────────────────────────────────────
  // Same flow as Google — redirects to Apple's consent screen.
  //
  // Prerequisites:
  //   1. Enable Apple provider in Supabase → Authentication → Providers
  //   2. Add your credentials from developer.apple.com
  const loginWithApple = async (): Promise<void> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) throw new Error(error.message)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        signup,
        logout,
        resetPassword,
        loginWithGoogle,
        loginWithFacebook,
        loginWithApple,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// ── useAuth hook ───────────────────────────────────────────────────────────
// Throws if used outside of AuthProvider so the error is caught early
// in development rather than silently returning undefined.
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}