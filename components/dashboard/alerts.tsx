"use client"

import { AlertTriangle, MapPinOff, Wrench } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Asset } from "@/lib/data"

interface AlertsProps {
  expiringWarranties: Asset[]
  lostAssets: Asset[]
  longRepairs: Asset[]
}

export function AlertsSection({ expiringWarranties, lostAssets, longRepairs }: AlertsProps) {
  const alerts = [
    {
      icon: AlertTriangle,
      color: "text-amber-500",
      bgColor: "bg-amber-50",
      title: `${expiringWarranties.length} warranties expiring soon`,
      items: expiringWarranties.map((a) => a.name),
      show: expiringWarranties.length > 0,
    },
    {
      icon: MapPinOff,
      color: "text-red-500",
      bgColor: "bg-red-50",
      title: `${lostAssets.length} asset${lostAssets.length !== 1 ? "s" : ""} marked as lost`,
      items: lostAssets.map((a) => a.name),
      show: lostAssets.length > 0,
    },
    {
      icon: Wrench,
      color: "text-blue-500",
      bgColor: "bg-blue-50",
      title: `${longRepairs.length} asset${longRepairs.length !== 1 ? "s" : ""} in repair`,
      items: longRepairs.map((a) => a.name),
      show: longRepairs.length > 0,
    },
  ]

  const visibleAlerts = alerts.filter((a) => a.show)

  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Alerts</CardTitle>
      </CardHeader>
      <CardContent>
        {visibleAlerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active alerts. All systems are looking good.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {visibleAlerts.map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 rounded-lg ${alert.bgColor} p-3`}>
                <alert.icon className={`mt-0.5 h-4 w-4 shrink-0 ${alert.color}`} />
                <div>
                  <p className="text-sm font-medium text-foreground">{alert.title}</p>
                  {alert.items.length > 0 && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {alert.items.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
