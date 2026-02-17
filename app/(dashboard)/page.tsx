import { getAssetStats, getRecentScans, getExpiringWarranties, assets } from "@/lib/data"
import { DashboardStats } from "@/components/dashboard/stats"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { RecentScans } from "@/components/dashboard/recent-scans"
import { AlertsSection } from "@/components/dashboard/alerts"
import { DashboardWelcome } from "@/components/dashboard/welcome"

export default function DashboardPage() {
  const stats = getAssetStats()
  const recentScans = getRecentScans()
  const expiringWarranties = getExpiringWarranties()
  const lostAssets = assets.filter((a) => a.status === "lost")
  const longRepairs = assets.filter((a) => a.status === "repair")

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <DashboardWelcome />
      <DashboardStats stats={stats} />
      <QuickActions />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentScans scans={recentScans} />
        </div>
        <div>
          <AlertsSection
            expiringWarranties={expiringWarranties}
            lostAssets={lostAssets}
            longRepairs={longRepairs}
          />
        </div>
      </div>
    </div>
  )
}
