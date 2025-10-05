"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

type Theme = "light" | "dark"
const THEME_KEY = "theme"

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  if (theme === "dark") root.classList.add("dark")
  else root.classList.remove("dark")
}

function getPreferredTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === "light" || saved === "dark") return saved
  } catch {}
  const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches
  return prefersDark ? "dark" : "light"
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const initial = getPreferredTheme()
    setTheme(initial)
    applyTheme(initial)
    setMounted(true)

    // If user hasn't explicitly chosen, respond to system changes
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)")
    const onChange = (e: MediaQueryListEvent) => {
      try {
        const saved = localStorage.getItem(THEME_KEY)
        if (!saved) {
          const next: Theme = e.matches ? "dark" : "light"
          setTheme(next)
          applyTheme(next)
        }
      } catch {}
    }
    mq?.addEventListener?.("change", onChange)
    return () => mq?.removeEventListener?.("change", onChange)
  }, [])

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    setTheme(next)
    applyTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {}
  }, [theme])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="gap-2 bg-transparent"
    >
      {/* simple token-friendly indicator; no external icons needed */}
      <span aria-hidden="true" className="h-4 w-4 rounded-full border border-border bg-primary/20" />
      <span className="text-sm">{mounted ? (theme === "dark" ? "Dark" : "Light") : "Theme"}</span>
    </Button>
  )
}
