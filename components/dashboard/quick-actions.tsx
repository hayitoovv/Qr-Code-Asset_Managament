"use client"

import Link from "next/link"
import { ScanLine, Plus, Printer, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

export function QuickActions() {
  const { canEdit } = useAuth()

  const actions = [
    { label: "Scan QR Code", href: "/scanner", icon: ScanLine, variant: "default" as const, show: true },
    { label: "Add New Asset", href: "/assets/new", icon: Plus, variant: "outline" as const, show: canEdit },
    { label: "Print QR Codes", href: "/print", icon: Printer, variant: "outline" as const, show: canEdit },
    { label: "View All Assets", href: "/assets", icon: BarChart3, variant: "outline" as const, show: true },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {actions
        .filter((a) => a.show)
        .map((action) => (
          <Button
            key={action.href}
            variant={action.variant}
            asChild
            className={action.variant === "default" ? "gradient-primary text-primary-foreground hover:opacity-90" : ""}
          >
            <Link href={action.href}>
              <action.icon className="mr-2 h-4 w-4" />
              {action.label}
            </Link>
          </Button>
        ))}
    </div>
  )
}
