export type Role = 'ADMIN' | 'USER' | 'MANAGER';
export type AssetCondition = 'NEW' | 'GOOD' | 'FAIR' | 'POOR';

export interface User {
  email: string;
  fullName: string;
  role: Role;
  token?: string;
}

export interface Department {
  id: number;
  departmentName: string;
  departmentCode: string;
  departmentDescription?: string;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  icon?: string;
  createdAt?: string;
}

export interface Status {
  id: number;
  status: string;
}

export interface Employee {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  position?: string;
  department?: Department;
  createdAt?: string;
}

export interface Asset {
  id: number;
  assetName: string;
  serialNumber?: string;
  description?: string;
  condition: AssetCondition;
  building?: string;
  floor?: number;
  room?: string;
  purchaseDate?: string;
  price?: number;
  warrantyEndDate?: string;
  scanCount: number;
  lastScanned?: string;
  createdAt: string;
  category: Category;
  status: Status;
  employee?: Employee;
  qrCode?: string;
}

export interface QrCode {
  id: number;
  qrCode: string;
  qrImageUrl: string;
  generatedAt: string;
  assetId: number;
}

export interface DashboardStats {
  totalAssets: number;
  assignedCount: number;
  availableCount: number;
  inRepairCount: number;
  lostCount: number;
  retiredCount?: number;
}

export interface RecentScan {
  id: number;
  assetId: number;
  assetName: string;
  qrCode: string;
  categoryName?: string;
  statusName?: string;
  scannedAt: string;
}

export interface StatusCount {
  statusName: string;
  count: number;
}

export interface CategoryCount {
  categoryName: string;
  count: number;
}
