"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { Mail, ArrowLeft, CheckCircle } from "lucide-react"

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [email, setEmail] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await resetPassword(email)
      setIsSuccess(true)
    } catch (error) {
      console.error("Reset failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="mx-auto max-w-md">
        <div className="rounded-3xl bg-card p-8 shadow-xl shadow-primary/5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)]">
            <CheckCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 font-serif text-2xl font-semibold text-foreground">
            Check Your Email
          </h1>
          <p className="mt-3 text-muted-foreground">
            {"We've sent a password reset link to"}{" "}
            <span className="font-medium text-foreground">{email}</span>
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            {"Didn't receive the email? Check your spam folder or"}
          </p>
          <Button
            variant="link"
            onClick={() => setIsSuccess(false)}
            className="text-primary"
          >
            try again with a different email
          </Button>
          
          <Link href="/login" className="mt-6 block">
            <Button
              variant="outline"
              className="w-full rounded-xl border-border py-5"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl bg-card p-8 shadow-xl shadow-primary/5">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Reset Your Password
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {"Don't worry, it happens. Enter your email and we'll send you a link to get back to your memories."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border-border bg-input pl-11 py-5"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-gradient-to-r from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)] py-6 text-white shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30"
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>

        <Link href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </div>
    </div>
  )
}
