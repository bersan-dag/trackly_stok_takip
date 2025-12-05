import React from 'react';
import { LayoutDashboard, Package, ArrowRightLeft, Users, Settings, LogOut, Layers, Sparkles, Factory, UploadCloud } from 'lucide-react';
import { View, User, UserRole } from '../types';

interface SidebarProps {
  currentView: View;
  onChangeView: (view: View) => void;
  currentUser: User | null;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, currentUser, onLogout }) => {
  
  // Role Helper Checks
  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isSupervisor = currentUser?.role === UserRole.WAREHOUSE_MANAGER; // Depo Müdürü
  const isWorker = currentUser?.role === UserRole.EMPLOYEE; // Depo Personeli
  const isViewer = currentUser?.role === UserRole.VIEWER;

  // Menu Configuration based on Roles
  const menuItems = [
    { 
      id: 'DASHBOARD', 
      label: 'Dashboard', 
      icon: LayoutDashboard,
      allowed: true // Everyone
    },
    { 
      id: 'PRODUCTS', 
      label: 'Ürün Listesi', 
      icon: Package,
      allowed: true // Everyone
    },
    { 
      id: 'STOCK_OPS', 
      label: 'Stok İşlemleri', 
      icon: ArrowRightLeft,
      allowed: !isViewer // Viewer cannot do stock ops
    },
    { 
      id: 'WAREHOUSES', 
      label: 'Depolar', 
      icon: Factory,
      allowed: isAdmin || isSupervisor // Worker usually stays in their own warehouse context
    },
    { 
      id: 'AI_INSIGHTS', 
      label: 'AI Analiz', 
      icon: Sparkles,
      allowed: isAdmin || isSupervisor // Strategic info for managers
    },
    { 
      id: 'USERS', 
      label: 'Kullanıcı Listesi', 
      icon: Users,
      allowed: isAdmin || isSupervisor // Supervisor views, Admin manages
    }, 
    { 
      id: 'BULK_IMPORT', 
      label: 'Toplu Ürün', 
      icon: UploadCloud,
      allowed: isAdmin || isSupervisor // Only managers should bulk import
    },
    { 
      id: 'SETTINGS', 
      label: 'Ayarlar', 
      icon: Settings,
      allowed: isAdmin // System settings are Admin only
    },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-2xl z-20">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-900/50">
          <Layers className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Trackly</h1>
          <p className="text-xs text-slate-400 font-medium">Enterprise v1.0</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.filter(item => item.allowed).map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id as View)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 
              ${currentView === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3 mb-4 px-2">
          <img src={currentUser?.avatar} alt="User" className="w-8 h-8 rounded-full border border-slate-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
            <div className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full 
                ${isAdmin ? 'bg-red-500' : 
                  isSupervisor ? 'bg-amber-500' : 
                  isWorker ? 'bg-blue-500' : 'bg-slate-500'}`}></span>
              <p className="text-xs text-slate-500 truncate capitalize">
                {isAdmin ? 'Yönetici' : 
                 isSupervisor ? 'Depo Müdürü' : 
                 isWorker ? 'Personel' : 'İzleyici'}
              </p>
            </div>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-red-400 bg-slate-800 hover:bg-red-900/20 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Güvenli Çıkış
        </button>
      </div>
    </div>
  );
};