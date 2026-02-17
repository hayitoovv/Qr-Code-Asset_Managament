"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import {
  ScanLine,
  Keyboard,
  X,
  ChevronRight,
  MapPin,
  User,
  Building,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  History,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import { CategoryIcon } from "@/components/category-icon"
import { getAssetByQrId, getAssetById, assets, type Asset } from "@/lib/data"
import { useAuth } from "@/lib/auth-context"

type ScanState = "scanning" | "manual" | "found" | "not-found"

export function ScannerView() {
  const { canEdit } = useAuth()
  const [state, setState] = useState<ScanState>("scanning")
  const [manualCode, setManualCode] = useState("")
  const [foundAsset, setFoundAsset] = useState<Asset | null>(null)
  const [scanHistory, setScanHistory] = useState<Asset[]>([])

  const handleScan = useCallback((code: string) => {
    // Try QR ID first, then asset ID
    const asset = getAssetByQrId(code) || getAssetById(code)
    if (asset) {
      setFoundAsset(asset)
      setState("found")
      setScanHistory((prev) => {
        const filtered = prev.filter((a) => a.id !== asset.id)
        return [asset, ...filtered].slice(0, 5)
      })
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(100)
    } else {
      setState("not-found")
    }
  }, [])

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualCode.trim()) {
      handleScan(manualCode.trim())
    }
  }

  const resetScanner = () => {
    setState("scanning")
    setFoundAsset(null)
    setManualCode("")
  }

  const simulateScan = () => {
    // Pick a random asset to simulate scanning
    const randomAsset = assets[Math.floor(Math.random() * assets.length)]
    handleScan(randomAsset.qrId)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Scanner Area */}
      {state === "scanning" && (
        <div className="flex flex-col items-center gap-6">
          {/* Camera viewfinder */}
          <div className="relative w-full max-w-md aspect-square rounded-2xl bg-foreground/5 border-2 border-dashed border-muted-foreground/20 overflow-hidden">
            {/* Animated scan effect */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                {/* Scanning frame corners */}
                <div className="h-48 w-48 relative">
                  <div className="absolute top-0 left-0 h-8 w-8 border-l-2 border-t-2 border-primary rounded-tl-lg" />
                  <div className="absolute top-0 right-0 h-8 w-8 border-r-2 border-t-2 border-primary rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 h-8 w-8 border-l-2 border-b-2 border-primary rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 h-8 w-8 border-r-2 border-b-2 border-primary rounded-br-lg" />
                  {/* Scan line */}
                  <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-primary/60 animate-pulse" />
                </div>
              </div>
            </div>
            {/* Overlay text */}
            <div className="absolute top-6 left-0 right-0 text-center">
              <p className="text-sm font-medium text-muted-foreground">Point camera at QR code</p>
            </div>
            <div className="absolute bottom-6 left-0 right-0 text-center">
              <p className="text-xs text-muted-foreground">Camera access requires HTTPS in production</p>
            </div>
          </div>

          {/* Demo scan button */}
          <Button
            onClick={simulateScan}
            className="gradient-primary text-primary-foreground hover:opacity-90"
            size="lg"
          >
            <ScanLine className="mr-2 h-5 w-5" />
            Simulate QR Scan
          </Button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            variant="outline"
            onClick={() => setState("manual")}
          >
            <Keyboard className="mr-2 h-4 w-4" />
            Enter code manually
          </Button>
        </div>
      )}

      {/* Manual Entry */}
      {state === "manual" && (
        <div className="flex flex-col items-center gap-6">
          <Card className="glass w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-foreground">Enter Asset Code</CardTitle>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetScanner}>
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleManualSubmit} className="flex flex-col gap-3">
                <Input
                  placeholder="e.g. AST-2026-00001"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="font-mono text-center text-lg"
                  autoFocus
                />
                <Button type="submit" className="w-full gradient-primary text-primary-foreground hover:opacity-90">
                  Look Up Asset
                </Button>
                <Button type="button" variant="ghost" onClick={resetScanner} className="w-full">
                  Back to scanner
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Scan Result - Found */}
      {state === "found" && foundAsset && (
        <div className="flex flex-col items-center gap-6">
          {/* Success indicator */}
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <ScanLine className="h-8 w-8 text-emerald-600" />
          </div>

          {/* Asset Card */}
          <Card className="glass w-full max-w-lg">
            <CardContent className="p-6">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
                  <CategoryIcon category={foundAsset.category} className="h-7 w-7 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-foreground">{foundAsset.name}</h3>
                  <p className="text-sm font-mono text-muted-foreground">{foundAsset.qrId}</p>
                  <StatusBadge status={foundAsset.status} className="mt-1" />
                </div>
              </div>

              {/* Quick Info Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <InfoCell
                  icon={<CategoryIcon category={foundAsset.category} className="h-4 w-4" />}
                  label="Category"
                  value={foundAsset.category.charAt(0).toUpperCase() + foundAsset.category.slice(1)}
                />
                <InfoCell
                  icon={<ClipboardList className="h-4 w-4" />}
                  label="Serial"
                  value={foundAsset.serialNumber}
                  mono
                />
                <InfoCell
                  icon={<User className="h-4 w-4" />}
                  label="Assigned To"
                  value={foundAsset.assignedTo?.name ?? "Unassigned"}
                />
                <InfoCell
                  icon={<Building className="h-4 w-4" />}
                  label="Department"
                  value={foundAsset.assignedTo?.department ?? "N/A"}
                />
              </div>

              {/* Location */}
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted p-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">
                  {foundAsset.location.building}, Floor {foundAsset.location.floor}, Room {foundAsset.location.room}
                </span>
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                Last scanned {formatDistanceToNow(new Date(foundAsset.lastScanned), { addSuffix: true })}
              </p>

              {/* Quick Actions */}
              <div className="mt-5 flex flex-col gap-2">
                {canEdit && (
                  <>
                    <Button variant="outline" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Update Status
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Transfer to Someone
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Report Issue
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Button asChild className="w-full gradient-primary text-primary-foreground hover:opacity-90">
                  <Link href={`/assets/${foundAsset.id}`}>
                    View Full Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Button variant="ghost" onClick={resetScanner}>
            <ScanLine className="mr-2 h-4 w-4" />
            Scan Another
          </Button>
        </div>
      )}

      {/* Not Found */}
      {state === "not-found" && (
        <div className="flex flex-col items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <X className="h-8 w-8 text-red-600" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-bold text-foreground">Asset Not Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">The scanned QR code does not match any asset in the system.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={resetScanner}>
              Try Again
            </Button>
            <Button variant="outline" onClick={() => setState("manual")}>
              Enter Manually
            </Button>
          </div>
        </div>
      )}

      {/* Scan History */}
      {scanHistory.length > 0 && (
        <Card className="glass max-w-lg mx-auto w-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
              <History className="h-4 w-4" />
              Recent Scans
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {scanHistory.map((asset) => (
                <Link
                  key={asset.id}
                  href={`/assets/${asset.id}`}
                  className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-muted/50"
                >
                  <CategoryIcon category={asset.category} className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{asset.name}</p>
                    <p className="text-xs font-mono text-muted-foreground">{asset.qrId}</p>
                  </div>
                  <StatusBadge status={asset.status} size="sm" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function InfoCell({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border p-3">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={`truncate text-sm font-medium text-foreground ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
      </div>
    </div>
  )
}
