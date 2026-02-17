"use client"

import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { CategoryIcon } from "@/components/category-icon"
import type { Asset } from "@/lib/data"

export function RecentScans({ scans }: { scans: Asset[] }) {
  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-foreground">Recent Scans</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {scans.map((asset) => (
            <Link
              key={asset.id}
              href={`/assets/${asset.id}`}
              className="flex items-center gap-4 px-6 py-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <CategoryIcon category={asset.category} className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{asset.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{asset.qrId}</p>
              </div>
              <div className="hidden items-center gap-3 sm:flex">
                <StatusBadge status={asset.status} size="sm" />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDistanceToNow(new Date(asset.lastScanned), { addSuffix: true })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
