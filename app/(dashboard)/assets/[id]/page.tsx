import { notFound } from "next/navigation"
import { getAssetById } from "@/lib/data"
import { AssetDetailView } from "@/components/assets/asset-detail-view"

export default async function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const asset = getAssetById(id)
  if (!asset) notFound()

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <AssetDetailView asset={asset} />
    </div>
  )
}
