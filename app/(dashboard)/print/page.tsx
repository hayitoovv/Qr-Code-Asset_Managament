import { assets } from "@/lib/data"
import { PrintView } from "@/components/print/print-view"

export default function PrintPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Print QR Codes</h2>
        <p className="text-sm text-muted-foreground">Select assets and print professional QR stickers.</p>
      </div>
      <PrintView assets={assets} />
    </div>
  )
}
