"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  Upload,
  Check,
  Printer,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { QrCodeDisplay } from "@/components/qr-code-display"
import { CATEGORY_CONFIG, departments, employees, type AssetCategory } from "@/lib/data"

const steps = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "Assignment" },
  { id: 3, title: "Review & QR" },
]

export function AddAssetForm() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    name: "",
    category: "" as AssetCategory | "",
    serialNumber: "",
    purchaseDate: "",
    purchasePrice: "",
    warrantyEnd: "",
    description: "",
    department: "",
    employeeId: "",
    building: "HQ",
    floor: "",
    room: "",
    condition: "New",
    printQr: true,
    emailQr: false,
  })

  const updateField = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, 3))
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1))

  const generatedQrId = `AST-2026-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`

  const filteredEmployees = formData.department
    ? employees.filter((e) => e.department === formData.department)
    : employees

  const handleSubmit = () => {
    // In a real app, this would POST to an API
    router.push("/assets")
  }

  return (
    <div className="max-w-2xl">
      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-6">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                currentStep >= step.id
                  ? "gradient-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
            </div>
            <span className={`text-sm ${currentStep >= step.id ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              {step.title}
            </span>
            {i < steps.length - 1 && <div className="mx-2 h-px w-8 bg-border" />}
          </div>
        ))}
      </div>

      {/* Step 1: Basic Info */}
      {currentStep === 1 && (
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Asset Name *</Label>
              <Input
                id="name"
                placeholder="e.g. MacBook Pro 16&quot;"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(v) => updateField("category", v)}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CATEGORY_CONFIG) as AssetCategory[]).map((c) => (
                      <SelectItem key={c} value={c}>{CATEGORY_CONFIG[c].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="serial">Serial Number *</Label>
                <Input
                  id="serial"
                  placeholder="e.g. DELL-XPS-001"
                  value={formData.serialNumber}
                  onChange={(e) => updateField("serialNumber", e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="purchaseDate">Purchase Date</Label>
                <Input
                  id="purchaseDate"
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => updateField("purchaseDate", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="price">Purchase Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="0.00"
                  value={formData.purchasePrice}
                  onChange={(e) => updateField("purchasePrice", e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="warranty">Warranty End Date</Label>
              <Input
                id="warranty"
                type="date"
                value={formData.warrantyEnd}
                onChange={(e) => updateField("warrantyEnd", e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the asset specifications, accessories, etc."
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Assignment */}
      {currentStep === 2 && (
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">Assignment (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="department">Department</Label>
                <Select value={formData.department} onValueChange={(v) => { updateField("department", v); updateField("employeeId", "") }}>
                  <SelectTrigger id="department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="employee">Employee</Label>
                <Select value={formData.employeeId} onValueChange={(v) => updateField("employeeId", v)}>
                  <SelectTrigger id="employee">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredEmployees.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.name} - {e.position}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="building">Building</Label>
                <Input
                  id="building"
                  value={formData.building}
                  onChange={(e) => updateField("building", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="floor">Floor</Label>
                <Input
                  id="floor"
                  placeholder="e.g. 3"
                  value={formData.floor}
                  onChange={(e) => updateField("floor", e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="room">Room</Label>
                <Input
                  id="room"
                  placeholder="e.g. 301"
                  value={formData.room}
                  onChange={(e) => updateField("room", e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="condition">Initial Condition</Label>
              <Select value={formData.condition} onValueChange={(v) => updateField("condition", v)}>
                <SelectTrigger id="condition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["New", "Excellent", "Good", "Fair", "Poor"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & QR */}
      {currentStep === 3 && (
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">QR Code Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <QrCodeDisplay value={generatedQrId} size={220} />
            <p className="text-lg font-mono font-bold text-foreground">{generatedQrId}</p>
            <p className="text-sm text-muted-foreground text-center">
              {formData.name || "Unnamed Asset"} - {formData.serialNumber || "No Serial"}
            </p>
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={formData.printQr}
                  onCheckedChange={(v) => updateField("printQr", v === true)}
                />
                <span className="text-sm text-foreground flex items-center gap-1.5">
                  <Printer className="h-3.5 w-3.5" />
                  Print QR sticker now
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={formData.emailQr}
                  onCheckedChange={(v) => updateField("emailQr", v === true)}
                />
                <span className="text-sm text-foreground">Email QR to assigned employee</span>
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        {currentStep < 3 ? (
          <Button onClick={nextStep} className="gradient-primary text-primary-foreground hover:opacity-90">
            Next
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="gradient-primary text-primary-foreground hover:opacity-90">
            <Check className="mr-2 h-4 w-4" />
            Create Asset
          </Button>
        )}
      </div>
    </div>
  )
}
