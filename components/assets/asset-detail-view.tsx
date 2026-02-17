"use client"

import { useState } from "react"
import Link from "next/link"
import { formatDistanceToNow, format, differenceInDays } from "date-fns"
import {
  ArrowLeft,
  Download,
  Printer,
  Share2,
  Pencil,
  MapPin,
  Calendar,
  DollarSign,
  Shield,
  Copy,
  Mail,
  Phone,
  UserCircle,
  RefreshCw,
  Package,
  Wrench,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/status-badge"
import { CategoryIcon } from "@/components/category-icon"
import { QrCodeDisplay } from "@/components/qr-code-display"
import { useAuth } from "@/lib/auth-context"
import type { Asset } from "@/lib/data"

export function AssetDetailView({ asset }: { asset: Asset }) {
  const { canEdit } = useAuth()
  const [copied, setCopied] = useState(false)
  const warrantyDays = differenceInDays(new Date(asset.warrantyEnd), new Date())

  const copySerial = () => {
    navigator.clipboard.writeText(asset.serialNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8">
            <Link href="/assets">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to assets</span>
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-foreground">{asset.name}</h2>
              <StatusBadge status={asset.status} />
            </div>
            <p className="text-sm font-mono text-muted-foreground">{asset.qrId}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Share2 className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
          {canEdit && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/assets/${asset.id}/edit`}>
                <Pencil className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Edit</span>
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* QR Code Section */}
        <Card className="glass">
          <CardContent className="flex flex-col items-center gap-4 p-6">
            <QrCodeDisplay value={`${typeof window !== "undefined" ? window.location.origin : ""}/assets/${asset.id}`} size={220} />
            <p className="text-sm font-mono text-muted-foreground">{asset.qrId}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/print?ids=${asset.id}`}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print
                </Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Scanned {asset.scanCount} times
            </p>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="info" className="w-full">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="info">Info</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              <TabsTrigger value="scans">Scans</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="mt-4">
              <div className="flex flex-col gap-4">
                {/* Basic Info */}
                <Card className="glass">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-foreground">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <InfoRow icon={Package} label="Category" value={asset.category.charAt(0).toUpperCase() + asset.category.slice(1)} />
                      <InfoRow
                        icon={Copy}
                        label="Serial Number"
                        value={
                          <button onClick={copySerial} className="flex items-center gap-1.5 font-mono text-sm text-foreground hover:text-primary transition-colors">
                            {asset.serialNumber}
                            <Copy className="h-3 w-3" />
                            {copied && <span className="text-xs text-emerald-500">Copied!</span>}
                          </button>
                        }
                      />
                      <InfoRow icon={Calendar} label="Purchase Date" value={format(new Date(asset.purchaseDate), "MMM d, yyyy")} />
                      <InfoRow icon={DollarSign} label="Purchase Price" value={`$${asset.purchasePrice.toLocaleString()}`} />
                      <InfoRow
                        icon={Shield}
                        label="Warranty"
                        value={
                          <span className={warrantyDays < 0 ? "text-destructive" : warrantyDays < 60 ? "text-amber-600" : "text-foreground"}>
                            {format(new Date(asset.warrantyEnd), "MMM d, yyyy")}
                            {warrantyDays > 0 ? ` (${warrantyDays} days left)` : " (expired)"}
                          </span>
                        }
                      />
                      <InfoRow icon={Package} label="Condition" value={asset.condition} />
                    </div>
                    {asset.description && (
                      <>
                        <Separator className="my-4" />
                        <p className="text-sm text-muted-foreground leading-relaxed">{asset.description}</p>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Assignment */}
                {asset.assignedTo && (
                  <Card className="glass">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold text-foreground">Assigned To</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          {asset.assignedTo.avatar}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{asset.assignedTo.name}</p>
                          <p className="text-sm text-muted-foreground">{asset.assignedTo.position} - {asset.assignedTo.department}</p>
                          <div className="mt-2 flex flex-wrap gap-3">
                            <a href={`mailto:${asset.assignedTo.email}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                              <Mail className="h-3 w-3" />
                              {asset.assignedTo.email}
                            </a>
                            <a href={`tel:${asset.assignedTo.phone}`} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                              <Phone className="h-3 w-3" />
                              {asset.assignedTo.phone}
                            </a>
                          </div>
                        </div>
                        {canEdit && (
                          <Button variant="outline" size="sm">
                            <RefreshCw className="mr-2 h-3.5 w-3.5" />
                            Reassign
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Location */}
                <Card className="glass">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-foreground">Location</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {asset.location.building}, Floor {asset.location.floor}, Room {asset.location.room}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Last scanned {formatDistanceToNow(new Date(asset.lastScanned), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              <Card className="glass">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-foreground">Activity Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <div className="absolute left-4 top-0 h-full w-px bg-border" />
                    <div className="flex flex-col gap-6">
                      {[...asset.history].reverse().map((event) => (
                        <div key={event.id} className="relative flex items-start gap-4 pl-10">
                          <div className="absolute left-2.5 top-0.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-background bg-primary" />
                          <div>
                            <div className="flex items-center gap-2">
                              <HistoryIcon type={event.type} />
                              <p className="font-medium text-sm text-foreground">{event.description}</p>
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              By {event.by} &middot; {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="maintenance" className="mt-4">
              <Card className="glass">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold text-foreground">Maintenance Records</CardTitle>
                  {canEdit && (
                    <Button size="sm" className="gradient-primary text-primary-foreground hover:opacity-90">
                      Add Record
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {asset.maintenance.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No maintenance records yet.</p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {asset.maintenance.map((record) => (
                        <div key={record.id} className="rounded-lg border p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm text-foreground capitalize">{record.type}: {record.issue}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">{format(new Date(record.date), "MMM d, yyyy")} - {record.provider}</p>
                            </div>
                            {record.cost > 0 && (
                              <span className="text-sm font-semibold text-foreground">${record.cost}</span>
                            )}
                          </div>
                          {record.resolution && (
                            <p className="mt-2 text-xs text-muted-foreground">{record.resolution}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scans" className="mt-4">
              <Card className="glass">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-foreground">Scan History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6 mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-foreground">{asset.scanCount}</p>
                      <p className="text-xs text-muted-foreground">Total Scans</p>
                    </div>
                    <Separator orientation="vertical" className="h-10" />
                    <div className="text-center">
                      <p className="text-2xl font-bold text-foreground">
                        {formatDistanceToNow(new Date(asset.lastScanned), { addSuffix: false })}
                      </p>
                      <p className="text-xs text-muted-foreground">Since Last Scan</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {asset.history
                      .filter((e) => e.type === "scanned")
                      .reverse()
                      .map((event) => (
                        <div key={event.id} className="flex items-center gap-3 rounded-lg border p-3">
                          <ScanLine className="h-4 w-4 text-primary" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">{event.by}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      ))}
                    {asset.history.filter((e) => e.type === "scanned").length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">No scan records available.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className="text-sm text-foreground">{value}</div>
      </div>
    </div>
  )
}

function HistoryIcon({ type }: { type: string }) {
  const iconMap: Record<string, React.ElementType> = {
    created: Package,
    assigned: UserCircle,
    status_changed: RefreshCw,
    scanned: ScanLine,
    transferred: RefreshCw,
    maintenance: Wrench,
  }
  const Icon = iconMap[type] || Clock
  return <Icon className="h-3.5 w-3.5 text-muted-foreground" />
}
