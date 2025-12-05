import { Product, User, UserRole, Warehouse, Transaction, TransactionType, AuditLog } from './types';

// Başlangıç için tek bir varsayılan depo.
export const MOCK_WAREHOUSES: Warehouse[] = [
  { id: 'w1', name: 'Ana Depo', location: 'Merkez', capacity: 10000 },
];

const defaultSettings = { theme: 'light' as const, language: 'tr' as const, notificationsEnabled: true };

// Sadece varsayılan Admin kullanıcısı
export const MOCK_USERS: User[] = [
  { 
    id: 'admin', 
    name: 'Sistem Yöneticisi', 
    username: 'admin', 
    password: 'admin', // İlk giriş şifresi
    role: UserRole.ADMIN, 
    avatar: 'https://ui-avatars.com/api/?name=Admin&background=0D8ABC&color=fff',
    isActive: true,
    settings: defaultSettings
  }
];

// Boş Ürün Listesi
export const MOCK_PRODUCTS: Product[] = [];

// Boş İşlem Geçmişi
export const MOCK_TRANSACTIONS: Transaction[] = [];

// Sistem Başlangıç Logu
export const MOCK_LOGS: AuditLog[] = [
  {
    id: 'init_1',
    action: 'SYSTEM_RESET',
    details: 'Sistem fabrika ayarlarına döndürüldü ve kullanıma hazır.',
    timestamp: new Date().toISOString(),
    userId: 'system',
    userName: 'Sistem',
    type: 'INFO'
  }
];