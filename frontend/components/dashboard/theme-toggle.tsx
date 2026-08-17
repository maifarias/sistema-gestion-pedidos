"use client"

import * as React from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const [dark, setDark] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark")
      ? true
      : document.documentElement.classList.contains("light")
        ? false
        : window.matchMedia("(prefers-color-scheme: dark)").matches
    setDark(isDark)
  }, [])

  function toggle() {
    const next = !dark
    setDark(next)
    const root = document.documentElement
    root.classList.remove("dark", "light")
    root.classList.add(next ? "dark" : "light")
  }

  return (
    <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label="Toggle theme">
      {dark ? <SunIcon /> : <MoonIcon />}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
