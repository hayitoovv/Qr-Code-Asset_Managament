import { AddAssetForm } from "@/components/assets/add-asset-form"

export default function AddAssetPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Add New Asset</h2>
        <p className="text-sm text-muted-foreground">Register a new asset and generate its QR code.</p>
      </div>
      <AddAssetForm />
    </div>
  )
}
