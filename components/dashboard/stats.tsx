"use client"

import { Package, Users, Box, Wrench } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface StatsProps {
  stats: {
    total: number
    assigned: number
    available: number
    repair: number
    totalValue: number
  }
}

const statCards = [
  {
    key: "total" as const,
    label: "Total Assets",
    icon: Package,
    color: "bg-primary/10 text-primary",
  },
  {
    key: "assigned" as const,
    label: "Assigned",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
    showPercent: true,
  },
  {
    key: "available" as const,
    label: "Available",
    icon: Box,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    key: "repair" as const,
    label: "In Repair",
    icon: Wrench,
    color: "bg-amber-100 text-amber-600",
  },
]

export function DashboardStats({ stats }: StatsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((card) => {
        const value = stats[card.key]
        return (
          <Card key={card.key} className="glass">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  {card.showPercent && stats.total > 0 && (
                    <span className="text-xs text-muted-foreground">
                      ({Math.round((value / stats.total) * 100)}%)
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
