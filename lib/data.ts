export type AssetStatus = "available" | "assigned" | "repair" | "lost" | "retired"
export type AssetCategory = "laptop" | "monitor" | "keyboard" | "printer" | "phone" | "tablet" | "server" | "other"
export type UserRole = "admin" | "operator" | "viewer"

// ── Users ──────────────────────────────────────────────
export interface User {
  id: string
  email: string
  password: string // hashed in production
  name: string
  role: UserRole
  avatar: string
}

export const ROLE_CONFIG: Record<UserRole, { label: string; description: string; color: string }> = {
  admin: {
    label: "Admin",
    description: "Full access, manages users, generates reports",
    color: "bg-primary/10 text-primary border-primary/20",
  },
  operator: {
    label: "Operator",
    description: "Create/edit assets, scan QR codes, conduct inventory",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  viewer: {
    label: "Viewer",
    description: "Read-only, can scan to view info",
    color: "bg-blue-100 text-blue-700 border-blue-200",
  },
}

export const users: User[] = [
  { id: "u1", email: "admin@assettrack.io", password: "admin123", name: "Alice Chen", role: "admin", avatar: "AC" },
  { id: "u2", email: "operator@assettrack.io", password: "operator123", name: "David Kim", role: "operator", avatar: "DK" },
  { id: "u3", email: "viewer@assettrack.io", password: "viewer123", name: "Grace Park", role: "viewer", avatar: "GP" },
]

// ── Departments ─────────────────────────────────────────
export interface Department {
  id: string
  name: string
  code: string
  manager: string
  description: string
  employeeCount?: number
  assetCount?: number
}

export const departmentsList: Department[] = [
  { id: "d1", name: "Engineering", code: "ENG-001", manager: "Alice Chen", description: "Software development, DevOps, and infrastructure engineering" },
  { id: "d2", name: "Design", code: "DSN-001", manager: "Bob Martinez", description: "UI/UX design, product design, and brand identity" },
  { id: "d3", name: "Marketing", code: "MKT-001", manager: "Carol White", description: "Digital marketing, content creation, and brand strategy" },
  { id: "d4", name: "IT", code: "IT-001", manager: "David Kim", description: "IT infrastructure, system administration, and tech support" },
  { id: "d5", name: "HR", code: "HR-001", manager: "Eva Johnson", description: "Human resources, recruitment, and employee engagement" },
  { id: "d6", name: "Finance", code: "FIN-001", manager: "Grace Park", description: "Financial planning, accounting, and budget management" },
  { id: "d7", name: "Operations", code: "OPS-001", manager: "Henry Wang", description: "Business operations, logistics, and supply chain management" },
  { id: "d8", name: "Sales", code: "SLS-001", manager: "Frank Lee", description: "Sales strategy, client relations, and revenue generation" },
]

// ── Employees ───────────────────────────────────────────
export interface Employee {
  id: string
  name: string
  email: string
  phone: string
  departmentId: string
  department: string
  position: string
  avatar: string
}

export interface HistoryEvent {
  id: string
  type: "created" | "assigned" | "status_changed" | "scanned" | "transferred" | "maintenance"
  description: string
  by: string
  timestamp: string
  details?: string
  from?: string
  to?: string
}

export interface MaintenanceRecord {
  id: string
  date: string
  type: "repair" | "cleaning" | "upgrade" | "inspection"
  issue: string
  resolution: string
  cost: number
  provider: string
}

export interface Asset {
  id: string
  qrId: string
  name: string
  category: AssetCategory
  serialNumber: string
  status: AssetStatus
  purchaseDate: string
  purchasePrice: number
  warrantyEnd: string
  description: string
  condition: string
  assignedTo: Employee | null
  location: { building: string; floor: string; room: string }
  history: HistoryEvent[]
  maintenance: MaintenanceRecord[]
  lastScanned: string
  scanCount: number
  createdAt: string
}

export const STATUS_CONFIG: Record<AssetStatus, { label: string; color: string; dotColor: string }> = {
  available: { label: "Available", color: "bg-emerald-100 text-emerald-700 border-emerald-200", dotColor: "bg-emerald-500" },
  assigned: { label: "Assigned", color: "bg-blue-100 text-blue-700 border-blue-200", dotColor: "bg-blue-500" },
  repair: { label: "In Repair", color: "bg-amber-100 text-amber-700 border-amber-200", dotColor: "bg-amber-500" },
  lost: { label: "Lost", color: "bg-red-100 text-red-700 border-red-200", dotColor: "bg-red-500" },
  retired: { label: "Retired", color: "bg-neutral-200 text-neutral-600 border-neutral-300", dotColor: "bg-neutral-400" },
}

export const CATEGORY_CONFIG: Record<AssetCategory, { label: string; icon: string }> = {
  laptop: { label: "Laptop", icon: "Laptop" },
  monitor: { label: "Monitor", icon: "Monitor" },
  keyboard: { label: "Keyboard", icon: "Keyboard" },
  printer: { label: "Printer", icon: "Printer" },
  phone: { label: "Phone", icon: "Smartphone" },
  tablet: { label: "Tablet", icon: "Tablet" },
  server: { label: "Server", icon: "Server" },
  other: { label: "Other", icon: "Package" },
}

const employees: Employee[] = [
  { id: "e1", name: "Alice Chen", email: "alice@company.com", phone: "+1 555-0101", departmentId: "d1", department: "Engineering", position: "Senior Developer", avatar: "AC" },
  { id: "e2", name: "Bob Martinez", email: "bob@company.com", phone: "+1 555-0102", departmentId: "d2", department: "Design", position: "UI/UX Lead", avatar: "BM" },
  { id: "e3", name: "Carol White", email: "carol@company.com", phone: "+1 555-0103", departmentId: "d3", department: "Marketing", position: "Marketing Manager", avatar: "CW" },
  { id: "e4", name: "David Kim", email: "david@company.com", phone: "+1 555-0104", departmentId: "d4", department: "IT", position: "System Admin", avatar: "DK" },
  { id: "e5", name: "Eva Johnson", email: "eva@company.com", phone: "+1 555-0105", departmentId: "d5", department: "HR", position: "HR Specialist", avatar: "EJ" },
  { id: "e6", name: "Frank Lee", email: "frank@company.com", phone: "+1 555-0106", departmentId: "d1", department: "Engineering", position: "Backend Developer", avatar: "FL" },
  { id: "e7", name: "Grace Park", email: "grace@company.com", phone: "+1 555-0107", departmentId: "d6", department: "Finance", position: "Accountant", avatar: "GP" },
  { id: "e8", name: "Henry Wang", email: "henry@company.com", phone: "+1 555-0108", departmentId: "d1", department: "Engineering", position: "DevOps Engineer", avatar: "HW" },
  { id: "e9", name: "Irene Nakamura", email: "irene@company.com", phone: "+1 555-0109", departmentId: "d7", department: "Operations", position: "Operations Lead", avatar: "IN" },
  { id: "e10", name: "Jake Thompson", email: "jake@company.com", phone: "+1 555-0110", departmentId: "d8", department: "Sales", position: "Sales Director", avatar: "JT" },
  { id: "e11", name: "Karen Liu", email: "karen@company.com", phone: "+1 555-0111", departmentId: "d4", department: "IT", position: "Network Engineer", avatar: "KL" },
  { id: "e12", name: "Leo Santos", email: "leo@company.com", phone: "+1 555-0112", departmentId: "d2", department: "Design", position: "Graphic Designer", avatar: "LS" },
]

export const departments = departmentsList.map((d) => d.name)

function makeHistory(assetId: string, assignee: Employee | null): HistoryEvent[] {
  const events: HistoryEvent[] = [
    { id: `${assetId}-h1`, type: "created", description: "Asset created", by: "Admin Alice", timestamp: "2025-11-01T09:00:00Z" },
  ]
  if (assignee) {
    events.push({ id: `${assetId}-h2`, type: "assigned", description: `Assigned to ${assignee.name}`, by: "Admin Alice", timestamp: "2025-11-05T14:30:00Z", to: assignee.name })
    events.push({ id: `${assetId}-h3`, type: "scanned", description: "Scanned during audit", by: assignee.name, timestamp: "2026-02-10T11:15:00Z" })
  }
  return events
}

export const assets: Asset[] = [
  { id: "1", qrId: "AST-2026-00001", name: "MacBook Pro 16\"", category: "laptop", serialNumber: "MBP-A2485-001", status: "assigned", purchaseDate: "2025-06-15", purchasePrice: 2499, warrantyEnd: "2026-06-15", description: "16-inch MacBook Pro with M3 Max chip, 36GB RAM, 1TB SSD", condition: "Excellent", assignedTo: employees[0], location: { building: "HQ", floor: "3", room: "301" }, history: makeHistory("1", employees[0]), maintenance: [], lastScanned: "2026-02-12T10:30:00Z", scanCount: 12, createdAt: "2025-06-15" },
  { id: "2", qrId: "AST-2026-00002", name: "Dell XPS 15", category: "laptop", serialNumber: "DELL-XPS-002", status: "assigned", purchaseDate: "2025-07-01", purchasePrice: 1899, warrantyEnd: "2026-07-01", description: "Dell XPS 15 with Intel i9, 32GB RAM, 512GB SSD", condition: "Good", assignedTo: employees[1], location: { building: "HQ", floor: "2", room: "205" }, history: makeHistory("2", employees[1]), maintenance: [], lastScanned: "2026-02-11T14:20:00Z", scanCount: 8, createdAt: "2025-07-01" },
  { id: "3", qrId: "AST-2026-00003", name: "ThinkPad X1 Carbon", category: "laptop", serialNumber: "LEN-X1C-003", status: "repair", purchaseDate: "2025-03-20", purchasePrice: 1649, warrantyEnd: "2026-03-20", description: "Lenovo ThinkPad X1 Carbon Gen 11, 16GB RAM, 512GB SSD", condition: "Fair", assignedTo: employees[2], location: { building: "HQ", floor: "1", room: "102" }, history: makeHistory("3", employees[2]), maintenance: [{ id: "m1", date: "2026-02-01", type: "repair", issue: "Screen flickering", resolution: "Display cable replaced", cost: 180, provider: "TechFix LLC" }], lastScanned: "2026-02-09T09:45:00Z", scanCount: 15, createdAt: "2025-03-20" },
  { id: "4", qrId: "AST-2026-00004", name: "HP EliteBook 850", category: "laptop", serialNumber: "HP-EB850-004", status: "assigned", purchaseDate: "2025-08-10", purchasePrice: 1399, warrantyEnd: "2026-08-10", description: "HP EliteBook 850 G10, 16GB RAM, 256GB SSD", condition: "Good", assignedTo: employees[3], location: { building: "HQ", floor: "B1", room: "Server Room" }, history: makeHistory("4", employees[3]), maintenance: [], lastScanned: "2026-02-13T08:00:00Z", scanCount: 22, createdAt: "2025-08-10" },
  { id: "5", qrId: "AST-2026-00005", name: "MacBook Air M3", category: "laptop", serialNumber: "MBA-M3-005", status: "available", purchaseDate: "2025-09-01", purchasePrice: 1299, warrantyEnd: "2026-09-01", description: "MacBook Air 15\" M3, 16GB RAM, 512GB SSD", condition: "New", assignedTo: null, location: { building: "HQ", floor: "1", room: "Storage" }, history: makeHistory("5", null), maintenance: [], lastScanned: "2026-02-08T16:30:00Z", scanCount: 3, createdAt: "2025-09-01" },
  { id: "6", qrId: "AST-2026-00006", name: "Surface Laptop 5", category: "laptop", serialNumber: "MS-SL5-006", status: "assigned", purchaseDate: "2025-05-15", purchasePrice: 1499, warrantyEnd: "2026-05-15", description: "Microsoft Surface Laptop 5, 16GB RAM, 512GB SSD", condition: "Good", assignedTo: employees[4], location: { building: "HQ", floor: "2", room: "210" }, history: makeHistory("6", employees[4]), maintenance: [], lastScanned: "2026-02-10T12:00:00Z", scanCount: 6, createdAt: "2025-05-15" },
  { id: "7", qrId: "AST-2026-00007", name: "Dell Latitude 5540", category: "laptop", serialNumber: "DELL-L5540-007", status: "assigned", purchaseDate: "2025-04-20", purchasePrice: 1199, warrantyEnd: "2026-04-20", description: "Dell Latitude 5540, Intel i7, 16GB RAM, 256GB SSD", condition: "Good", assignedTo: employees[5], location: { building: "HQ", floor: "3", room: "305" }, history: makeHistory("7", employees[5]), maintenance: [], lastScanned: "2026-02-12T15:00:00Z", scanCount: 9, createdAt: "2025-04-20" },
  { id: "8", qrId: "AST-2026-00008", name: "MacBook Pro 14\"", category: "laptop", serialNumber: "MBP-14-008", status: "lost", purchaseDate: "2025-02-10", purchasePrice: 1999, warrantyEnd: "2026-02-10", description: "14-inch MacBook Pro M3 Pro, 18GB RAM, 512GB SSD", condition: "Unknown", assignedTo: employees[6], location: { building: "Unknown", floor: "-", room: "-" }, history: [...makeHistory("8", employees[6]), { id: "8-h4", type: "status_changed" as const, description: "Marked as lost", by: "Admin Alice", timestamp: "2026-01-28T10:00:00Z", from: "Assigned", to: "Lost" }], maintenance: [], lastScanned: "2026-01-15T09:00:00Z", scanCount: 5, createdAt: "2025-02-10" },
  { id: "9", qrId: "AST-2026-00009", name: "ThinkPad T14s", category: "laptop", serialNumber: "LEN-T14S-009", status: "assigned", purchaseDate: "2025-07-25", purchasePrice: 1349, warrantyEnd: "2026-07-25", description: "Lenovo ThinkPad T14s Gen 4, AMD Ryzen 7, 16GB RAM", condition: "Good", assignedTo: employees[7], location: { building: "HQ", floor: "3", room: "310" }, history: makeHistory("9", employees[7]), maintenance: [], lastScanned: "2026-02-11T11:30:00Z", scanCount: 7, createdAt: "2025-07-25" },
  { id: "10", qrId: "AST-2026-00010", name: "HP ProBook 450", category: "laptop", serialNumber: "HP-PB450-010", status: "retired", purchaseDate: "2023-01-15", purchasePrice: 899, warrantyEnd: "2024-01-15", description: "HP ProBook 450 G9, Intel i5, 8GB RAM, 256GB SSD", condition: "Poor", assignedTo: null, location: { building: "HQ", floor: "B1", room: "Storage" }, history: [...makeHistory("10", null), { id: "10-h2", type: "status_changed" as const, description: "Retired from service", by: "Admin Alice", timestamp: "2025-12-01T10:00:00Z", from: "Available", to: "Retired" }], maintenance: [{ id: "m2", date: "2025-06-15", type: "repair", issue: "Battery not holding charge", resolution: "Battery replaced", cost: 120, provider: "TechFix LLC" }], lastScanned: "2025-12-01T10:00:00Z", scanCount: 30, createdAt: "2023-01-15" },
  { id: "11", qrId: "AST-2026-00011", name: "Dell UltraSharp 27\"", category: "monitor", serialNumber: "DELL-U2723-011", status: "assigned", purchaseDate: "2025-06-15", purchasePrice: 619, warrantyEnd: "2028-06-15", description: "Dell UltraSharp 27\" 4K USB-C Hub Monitor", condition: "Excellent", assignedTo: employees[0], location: { building: "HQ", floor: "3", room: "301" }, history: makeHistory("11", employees[0]), maintenance: [], lastScanned: "2026-02-12T10:32:00Z", scanCount: 4, createdAt: "2025-06-15" },
  { id: "12", qrId: "AST-2026-00012", name: "LG 32UN880", category: "monitor", serialNumber: "LG-32UN-012", status: "assigned", purchaseDate: "2025-07-01", purchasePrice: 699, warrantyEnd: "2028-07-01", description: "LG 32\" UltraFine Ergo 4K Monitor with Ergo Stand", condition: "Good", assignedTo: employees[1], location: { building: "HQ", floor: "2", room: "205" }, history: makeHistory("12", employees[1]), maintenance: [], lastScanned: "2026-02-11T14:22:00Z", scanCount: 3, createdAt: "2025-07-01" },
  { id: "13", qrId: "AST-2026-00013", name: "Samsung 34\" Curved", category: "monitor", serialNumber: "SAM-34C-013", status: "available", purchaseDate: "2025-09-10", purchasePrice: 549, warrantyEnd: "2028-09-10", description: "Samsung 34\" Ultra-Wide Curved Monitor", condition: "New", assignedTo: null, location: { building: "HQ", floor: "1", room: "Storage" }, history: makeHistory("13", null), maintenance: [], lastScanned: "2026-02-05T16:00:00Z", scanCount: 2, createdAt: "2025-09-10" },
  { id: "14", qrId: "AST-2026-00014", name: "ASUS ProArt 27\"", category: "monitor", serialNumber: "ASUS-PA27-014", status: "assigned", purchaseDate: "2025-08-01", purchasePrice: 429, warrantyEnd: "2028-08-01", description: "ASUS ProArt 27\" IPS Monitor for creative work", condition: "Good", assignedTo: employees[2], location: { building: "HQ", floor: "1", room: "102" }, history: makeHistory("14", employees[2]), maintenance: [], lastScanned: "2026-02-09T09:47:00Z", scanCount: 5, createdAt: "2025-08-01" },
  { id: "15", qrId: "AST-2026-00015", name: "Dell 24\" Monitor", category: "monitor", serialNumber: "DELL-P24-015", status: "available", purchaseDate: "2025-10-01", purchasePrice: 299, warrantyEnd: "2028-10-01", description: "Dell 24\" FHD IPS Monitor", condition: "New", assignedTo: null, location: { building: "HQ", floor: "1", room: "Storage" }, history: makeHistory("15", null), maintenance: [], lastScanned: "2026-01-20T10:00:00Z", scanCount: 1, createdAt: "2025-10-01" },
  { id: "16", qrId: "AST-2026-00016", name: "Logitech MX Keys", category: "keyboard", serialNumber: "LOG-MXK-016", status: "assigned", purchaseDate: "2025-06-15", purchasePrice: 99, warrantyEnd: "2026-06-15", description: "Logitech MX Keys Advanced Wireless Keyboard", condition: "Good", assignedTo: employees[0], location: { building: "HQ", floor: "3", room: "301" }, history: makeHistory("16", employees[0]), maintenance: [], lastScanned: "2026-02-12T10:35:00Z", scanCount: 2, createdAt: "2025-06-15" },
  { id: "17", qrId: "AST-2026-00017", name: "Apple Magic Keyboard", category: "keyboard", serialNumber: "APL-MK-017", status: "assigned", purchaseDate: "2025-07-01", purchasePrice: 129, warrantyEnd: "2026-07-01", description: "Apple Magic Keyboard with Touch ID and Numeric Keypad", condition: "Good", assignedTo: employees[1], location: { building: "HQ", floor: "2", room: "205" }, history: makeHistory("17", employees[1]), maintenance: [], lastScanned: "2026-02-11T14:25:00Z", scanCount: 2, createdAt: "2025-07-01" },
  { id: "18", qrId: "AST-2026-00018", name: "Keychron K3 Pro", category: "keyboard", serialNumber: "KEY-K3P-018", status: "available", purchaseDate: "2025-11-01", purchasePrice: 89, warrantyEnd: "2026-11-01", description: "Keychron K3 Pro Low-Profile Mechanical Keyboard", condition: "New", assignedTo: null, location: { building: "HQ", floor: "1", room: "Storage" }, history: makeHistory("18", null), maintenance: [], lastScanned: "2026-01-15T14:00:00Z", scanCount: 1, createdAt: "2025-11-01" },
  { id: "19", qrId: "AST-2026-00019", name: "HP LaserJet Pro", category: "printer", serialNumber: "HP-LJP-019", status: "assigned", purchaseDate: "2025-04-01", purchasePrice: 399, warrantyEnd: "2026-04-01", description: "HP LaserJet Pro MFP M428fdn printer/scanner", condition: "Good", assignedTo: employees[3], location: { building: "HQ", floor: "2", room: "Print Room" }, history: makeHistory("19", employees[3]), maintenance: [{ id: "m3", date: "2026-01-15", type: "cleaning", issue: "Regular maintenance", resolution: "Cleaned and calibrated", cost: 50, provider: "Internal IT" }], lastScanned: "2026-02-13T08:05:00Z", scanCount: 18, createdAt: "2025-04-01" },
  { id: "20", qrId: "AST-2026-00020", name: "Brother MFC-L8900CDW", category: "printer", serialNumber: "BRO-MFC-020", status: "repair", purchaseDate: "2025-01-15", purchasePrice: 549, warrantyEnd: "2026-01-15", description: "Brother Color Laser All-in-One Printer", condition: "Fair", assignedTo: employees[3], location: { building: "HQ", floor: "1", room: "Print Room" }, history: [...makeHistory("20", employees[3]), { id: "20-h4", type: "status_changed" as const, description: "Sent to repair - paper jam mechanism", by: "David Kim", timestamp: "2026-02-08T14:00:00Z", from: "Assigned", to: "In Repair" }], maintenance: [{ id: "m4", date: "2025-08-20", type: "repair", issue: "Toner replacement", resolution: "Replaced all toner cartridges", cost: 200, provider: "Brother Service Center" }, { id: "m5", date: "2026-02-08", type: "repair", issue: "Paper jam mechanism stuck", resolution: "Pending repair", cost: 0, provider: "Brother Service Center" }], lastScanned: "2026-02-08T14:05:00Z", scanCount: 25, createdAt: "2025-01-15" },
]

export function getAssetById(id: string): Asset | undefined {
  return assets.find((a) => a.id === id)
}

export function getAssetByQrId(qrId: string): Asset | undefined {
  return assets.find((a) => a.qrId === qrId)
}

export function getAssetStats() {
  const total = assets.length
  const assigned = assets.filter((a) => a.status === "assigned").length
  const available = assets.filter((a) => a.status === "available").length
  const repair = assets.filter((a) => a.status === "repair").length
  const lost = assets.filter((a) => a.status === "lost").length
  const retired = assets.filter((a) => a.status === "retired").length
  const totalValue = assets.reduce((sum, a) => sum + a.purchasePrice, 0)
  return { total, assigned, available, repair, lost, retired, totalValue }
}

export function getRecentScans() {
  return [...assets]
    .sort((a, b) => new Date(b.lastScanned).getTime() - new Date(a.lastScanned).getTime())
    .slice(0, 10)
}

export function getExpiringWarranties() {
  const now = new Date()
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  return assets.filter((a) => {
    const end = new Date(a.warrantyEnd)
    return end > now && end < thirtyDays && a.status !== "retired"
  })
}

export function getDepartmentById(id: string): Department | undefined {
  return departmentsList.find((d) => d.id === id)
}

export function getEmployeeById(id: string): Employee | undefined {
  return employees.find((e) => e.id === id)
}

export function getEmployeesByDepartment(departmentId: string): Employee[] {
  return employees.filter((e) => e.departmentId === departmentId)
}

export function getDepartmentStats() {
  return departmentsList.map((dept) => {
    const deptEmployees = employees.filter((e) => e.departmentId === dept.id)
    const deptAssets = assets.filter((a) => a.assignedTo && deptEmployees.some((e) => e.id === a.assignedTo?.id))
    return {
      ...dept,
      employeeCount: deptEmployees.length,
      assetCount: deptAssets.length,
    }
  })
}

export function getEmployeeStats(employeeId: string) {
  const employeeAssets = assets.filter((a) => a.assignedTo?.id === employeeId)
  return {
    totalAssets: employeeAssets.length,
    totalValue: employeeAssets.reduce((sum, a) => sum + a.purchasePrice, 0),
    assets: employeeAssets,
  }
}

export function authenticateUser(email: string, password: string): User | null {
  return users.find((u) => u.email === email && u.password === password) ?? null
}

export { employees }
