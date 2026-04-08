"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth-context"
import { User, Mail, Lock, Bell, Palette, Shield, ArrowLeft, Save, Check } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [saved, setSaved] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  })
  const [notifications, setNotifications] = useState({
    email: true,
    puzzleComplete: true,
    newFeatures: false,
  })

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.push("/dashboard")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h1 className="font-serif text-2xl font-semibold text-foreground">Settings</h1>
      </div>

      <div className="space-y-6">
        {/* Profile Section */}
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)]">
              <User className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Profile Information</h2>
              <p className="text-sm text-muted-foreground">Update your personal details</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-xl border-border bg-input pl-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="rounded-xl border-border bg-input pl-11"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)]">
              <Bell className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Notifications</h2>
              <p className="text-sm text-muted-foreground">Manage how we contact you</p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { id: "email", label: "Email Notifications", desc: "Receive updates via email" },
              { id: "puzzleComplete", label: "Puzzle Completions", desc: "Get notified when friends complete your puzzles" },
              { id: "newFeatures", label: "New Features", desc: "Be the first to know about new features" },
            ].map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium text-foreground">{item.label}</div>
                  <div className="text-sm text-muted-foreground">{item.desc}</div>
                </div>
                <button
                  onClick={() =>
                    setNotifications({
                      ...notifications,
                      [item.id]: !notifications[item.id as keyof typeof notifications],
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    notifications[item.id as keyof typeof notifications]
                      ? "bg-primary"
                      : "bg-muted"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      notifications[item.id as keyof typeof notifications]
                        ? "left-5.5 translate-x-0"
                        : "left-0.5"
                    }`}
                    style={{
                      left: notifications[item.id as keyof typeof notifications] ? "22px" : "2px",
                    }}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Security Section */}
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)]">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Security</h2>
              <p className="text-sm text-muted-foreground">Manage your account security</p>
            </div>
          </div>

          <div className="space-y-4">
            <Button variant="outline" className="w-full justify-start rounded-xl border-border py-6">
              <Lock className="mr-3 h-4 w-4" />
              Change Password
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                logout()
                router.push("/")
              }}
              className="w-full justify-start rounded-xl border-destructive py-6 text-destructive hover:bg-destructive/5"
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          className="w-full rounded-xl bg-gradient-to-r from-[oklch(0.75_0.15_350)] to-[oklch(0.65_0.2_10)] py-6 text-white"
        >
          {saved ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
