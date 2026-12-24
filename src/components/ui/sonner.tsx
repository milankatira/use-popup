"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

export function Toaster() {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme === "light" ? "light" : "dark"}
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !border-border !bg-popover !text-foreground !font-[inherit]",
          description: "!text-muted-foreground",
          success: "[&_[data-icon]]:!text-flame",
          error: "[&_[data-icon]]:!text-destructive",
        },
      }}
    />
  )
}
