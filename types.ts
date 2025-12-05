export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
  WAREHOUSE_MANAGER = 'WAREHOUSE_MANAGER',
  VIEWER = 'VIEWER' // Yeni rol: Sadece görüntüleme
}

export enum TransactionType {
  IN = 'IN',
  OUT = 'OUT',
  TRANSFER = 'TRANSFER',
  ADJUSTMENT = 'ADJUSTMENT'
}

export interface UserSettings {
  theme: 'light' | 'dark';
  language: 'tr' | 'en';
  notificationsEnabled: boolean;
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: UserRole;
  avatar: string;
  assignedWarehouseId?: string;
  isActive: boolean; // Kullanıcı pasif edilebilir
  lastLogin?: string;
  settings: UserSettings;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  weight: number;
  minStock: number;
  description: string;
  imageUrl: string;
  isArchived: boolean;
  stockByWarehouse: Record<string, number>;
}

export interface Transaction {
  id: string;
  productId: string;
  type: TransactionType;
  quantity: number;
  date: string;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  userId: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  userName: string;
  timestamp: string;
  type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
}

export interface AppState {
  products: Product[];
  warehouses: Warehouse[];
  transactions: Transaction[];
  users: User[];
  currentUser: User | null;
  auditLogs: AuditLog[];
}

export type View = 'DASHBOARD' | 'PRODUCTS' | 'STOCK_OPS' | 'WAREHOUSES' | 'USERS' | 'AI_INSIGHTS' | 'SETTINGS' | 'ADMIN_PANEL' | 'BULK_IMPORT';