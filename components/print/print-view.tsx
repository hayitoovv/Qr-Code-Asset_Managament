"use client"

import { useState } from "react"
import { Printer, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { QrCodeDisplay } from "@/components/qr-code-display"
import { CategoryIcon } from "@/components/category-icon"
import type { Asset } from "@/lib/data"

const stickerSizes = [
  { value: "small", label: "Small", dimensions: "30x30mm" },
  { value: "medium", label: "Medium", dimensions: "50x50mm" },
  { value: "large", label: "Large", dimensions: "70x70mm" },
]

const layouts = [
  { value: "1", label: "1 per page", description: "A4, with asset info" },
  { value: "9", label: "9 per page", description: "3x3 grid" },
  { value: "24", label: "24 per page", description: "Small stickers" },
]

export function PrintView({ assets }: { assets: Asset[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [stickerSize, setStickerSize] = useState("medium")
  const [layout, setLayout] = useState("9")
  const [includeOptions, setIncludeOptions] = useState({
    name: true,
    serial: true,
    department: true,
    date: false,
  })

  const toggleAsset = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAll = () => {
    if (selected.size === assets.length) setSelected(new Set())
    else setSelected(new Set(assets.map((a) => a.id)))
  }

  const selectedAssets = assets.filter((a) => selected.has(a.id))

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: Configuration */}
      <div className="flex flex-col gap-4 lg:col-span-1">
        {/* Sticker Size */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground">Sticker Size</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={stickerSize} onValueChange={setStickerSize} className="flex flex-col gap-2">
              {stickerSizes.map((size) => (
                <Label
                  key={size.value}
                  htmlFor={`size-${size.value}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    stickerSize === size.value ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                  }`}
                >
                  <RadioGroupItem value={size.value} id={`size-${size.value}`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{size.label}</p>
                    <p className="text-xs text-muted-foreground">{size.dimensions}</p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Layout */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground">Layout</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={layout} onValueChange={setLayout} className="flex flex-col gap-2">
              {layouts.map((l) => (
                <Label
                  key={l.value}
                  htmlFor={`layout-${l.value}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    layout === l.value ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                  }`}
                >
                  <RadioGroupItem value={l.value} id={`layout-${l.value}`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{l.label}</p>
                    <p className="text-xs text-muted-foreground">{l.description}</p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Include Options */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-foreground">Include on Sticker</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {Object.entries(includeOptions).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between">
                <Label htmlFor={`opt-${key}`} className="text-sm text-foreground capitalize">{key === "serial" ? "Serial Number" : key === "date" ? "Purchase Date" : key}</Label>
                <Switch
                  id={`opt-${key}`}
                  checked={val}
                  onCheckedChange={(checked) =>
                    setIncludeOptions((prev) => ({ ...prev, [key]: checked }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Button
          className="w-full gradient-primary text-primary-foreground hover:opacity-90"
          disabled={selected.size === 0}
          onClick={() => window.print()}
        >
          <Printer className="mr-2 h-4 w-4" />
          Print {selected.size} Sticker{selected.size !== 1 ? "s" : ""}
        </Button>
      </div>

      {/* Right: Asset Selection & Preview */}
      <div className="flex flex-col gap-4 lg:col-span-2">
        {/* Select Assets */}
        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold text-foreground">
              Select Assets ({selected.size} of {assets.length})
            </CardTitle>
            <Button variant="outline" size="sm" onClick={selectAll}>
              {selected.size === assets.length ? "Deselect All" : "Select All"}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => toggleAsset(asset.id)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    selected.has(asset.id) ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                  }`}
                >
                  <div className={`flex h-5 w-5 items-center justify-center rounded border ${
                    selected.has(asset.id) ? "bg-primary border-primary" : "border-muted-foreground/30"
                  }`}>
                    {selected.has(asset.id) && <Check className="h-3 w-3 text-primary-foreground" />}
                  </div>
                  <CategoryIcon category={asset.category} className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{asset.name}</p>
                    <p className="text-xs font-mono text-muted-foreground">{asset.qrId}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        {selectedAssets.length > 0 && (
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-foreground">Print Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`grid gap-4 ${
                layout === "1" ? "grid-cols-1" : layout === "9" ? "grid-cols-3" : "grid-cols-4"
              }`}>
                {selectedAssets.slice(0, parseInt(layout)).map((asset) => (
                  <div key={asset.id} className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-3">
                    <QrCodeDisplay
                      value={`/assets/${asset.id}`}
                      size={stickerSize === "small" ? 80 : stickerSize === "medium" ? 120 : 160}
                    />
                    {includeOptions.name && (
                      <p className="text-xs font-medium text-foreground text-center truncate w-full">{asset.name}</p>
                    )}
                    {includeOptions.serial && (
                      <p className="text-[10px] font-mono text-muted-foreground">{asset.serialNumber}</p>
                    )}
                    {includeOptions.department && asset.assignedTo && (
                      <p className="text-[10px] text-muted-foreground">{asset.assignedTo.department}</p>
                    )}
                    <p className="text-[10px] font-mono text-muted-foreground">{asset.qrId}</p>
                  </div>
                ))}
              </div>
              {selectedAssets.length > parseInt(layout) && (
                <p className="mt-3 text-xs text-muted-foreground text-center">
                  +{selectedAssets.length - parseInt(layout)} more on additional pages
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
