import { assets } from "@/lib/data"
import { AssetsView } from "@/components/assets/assets-view"

export default function AssetsPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Assets</h2>
          <p className="text-sm text-muted-foreground">Manage and track all your IT assets.</p>
        </div>
      </div>
      <AssetsView assets={assets} />
    </div>
  )
}
