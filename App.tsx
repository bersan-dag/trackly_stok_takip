import React, { useState } from 'react';
import { Sidebar } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Products } from './components/Products';
import { StockOperations } from './components/StockOperations';
import { Settings } from './components/Settings';
import { AIInsights } from './components/AIInsights';
import { BulkImport } from './components/BulkImport';
import { Auth } from './components/Auth';
import { Product, Transaction, User, View, Warehouse, TransactionType, AuditLog, UserRole } from './types';
import { MOCK_PRODUCTS, MOCK_TRANSACTIONS, MOCK_USERS, MOCK_WAREHOUSES, MOCK_LOGS } from './constants';
import { Factory, Shield, ArrowLeft, Search, Package, Plus, X, MapPin } from 'lucide-react';

const App: React.FC = () => {
  // --- Auth State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // --- App State ---
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [warehouseSearchTerm, setWarehouseSearchTerm] = useState('');
  
  // Warehouse Creation State
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [newWarehouseData, setNewWarehouseData] = useState({ name: '', location: '', capacity: 0 });
  
  // Data State
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(MOCK_WAREHOUSES);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_LOGS);

  // --- Helpers ---
  const addLog = (action: string, details: string, type: AuditLog['type'] = 'INFO') => {
    const newLog: AuditLog = {
      id: Date.now().toString(),
      action,
      details,
      timestamp: new Date().toISOString(),
      userId: currentUser?.id || 'system',
      userName: currentUser?.name || 'Sistem',
      type
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  /**
   * Merkezi Yetki Kontrol Fonksiyonu
   * Eğer kullanıcı belirtilen rollerden birine sahip değilse işlem engellenir ve uyarı verilir.
   */
  const checkPermission = (actionName: string, allowedRoles: UserRole[]): boolean => {
    if (!currentUser) return false;

    if (!allowedRoles.includes(currentUser.role)) {
      const message = `Erişim Reddedildi: ${actionName} işlemini yapma yetkiniz bulunmamaktadır. Lütfen yönetici ile iletişime geçin.`;
      alert(message); // Kullanıcıya sesli/görsel uyarı (native alert)
      
      addLog('SECURITY_ALERT', `Yetkisiz işlem denemesi: ${actionName} (${currentUser.username})`, 'WARNING');
      return false;
    }
    return true;
  };

  // --- Auth Handlers ---
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    addLog('USER_LOGIN', `Kullanıcı giriş yaptı: ${user.username}`, 'SUCCESS');
  };

  const handleFailLogin = (username: string) => {
    setAuditLogs(prev => [...prev, {
      id: Date.now().toString(),
      action: 'LOGIN_FAILED',
      details: `Hatalı giriş denemesi: ${username}`,
      timestamp: new Date().toISOString(),
      userId: 'system',
      userName: 'Sistem',
      type: 'WARNING'
    }]);
  };

  const handleLogout = () => {
    addLog('USER_LOGOUT', `Kullanıcı çıkış yaptı: ${currentUser?.username}`);
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentView('DASHBOARD');
  };

  // --- Data Handlers ---

  const handleAddProduct = (newProduct: Product) => {
    // Sadece Admin ve Supervisor ürün ekleyebilir
    if (!checkPermission('Ürün Ekleme', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER])) return;

    setProducts(prev => [...prev, newProduct]);
    addLog('PRODUCT_ADD', `Yeni ürün eklendi: ${newProduct.name} (${newProduct.sku})`, 'SUCCESS');
  };

  const handleBulkImport = (newProducts: Product[]) => {
    if (!checkPermission('Toplu Veri Girişi', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER])) return;

    setProducts(prev => [...prev, ...newProducts]);
    addLog('BULK_IMPORT', `${newProducts.length} adet ürün toplu olarak sisteme yüklendi.`, 'SUCCESS');
    alert(`${newProducts.length} adet ürün başarıyla eklendi!`);
    setCurrentView('PRODUCTS');
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    // Sadece Admin ve Supervisor ürün düzenleyebilir
    if (!checkPermission('Ürün Düzenleme', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER])) return;

    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    addLog('PRODUCT_UPDATE', `Ürün güncellendi: ${updatedProduct.name}`, 'INFO');
  };

  const handleDeleteProduct = (id: string) => {
    // Sadece Admin ve Supervisor ürün silebilir
    if (!checkPermission('Ürün Silme', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER])) return;

    const p = products.find(prod => prod.id === id);
    if (confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
      addLog('PRODUCT_DELETE', `Ürün silindi: ${p?.name || id}`, 'WARNING');
    }
  };

  const handleArchiveProduct = (id: string) => {
    // Sadece Admin ve Supervisor arşivleyebilir
    if (!checkPermission('Ürün Arşivleme', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER])) return;

    const p = products.find(prod => prod.id === id);
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isArchived: !p.isArchived } : p));
    addLog('PRODUCT_ARCHIVE', `Ürün ${p?.isArchived ? 'arşivden çıkarıldı' : 'arşivlendi'}: ${p?.name}`, 'INFO');
  };

  const handleTransaction = (
    type: TransactionType, 
    productId: string, 
    quantity: number, 
    fromWid: string | undefined, 
    toWid: string | undefined,
    notes: string
  ) => {
    // Viewer hariç herkes işlem yapabilir (Admin, Manager, Employee)
    if (!checkPermission('Stok İşlemi', [UserRole.ADMIN, UserRole.WAREHOUSE_MANAGER, UserRole.EMPLOYEE])) return;

    const newTx: Transaction = {
      id: Date.now().toString(),
      productId,
      type,
      quantity,
      date: new Date().toISOString(),
      fromWarehouseId: fromWid,
      toWarehouseId: toWid,
      userId: currentUser?.name || 'Unknown',
      notes
    };

    setTransactions(prev => [newTx, ...prev]);

    const productName = products.find(p => p.id === productId)?.name;
    addLog('STOCK_TRANSACTION', `${type} işlemi: ${productName}, Miktar: ${quantity}`, 'SUCCESS');

    // Update Stock Levels
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;

      const newStock = { ...p.stockByWarehouse };

      if (type === TransactionType.IN && toWid) {
        newStock[toWid] = (newStock[toWid] || 0) + quantity;
      } else if (type === TransactionType.OUT && fromWid) { 
        newStock[fromWid] = Math.max(0, (newStock[fromWid] || 0) - quantity);
      } else if (type === TransactionType.TRANSFER && fromWid && toWid) {
        newStock[fromWid] = Math.max(0, (newStock[fromWid] || 0) - quantity);
        newStock[toWid] = (newStock[toWid] || 0) + quantity;
      }

      return { ...p, stockByWarehouse: newStock };
    }));
  };

  const handleCreateWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPermission('Depo Ekleme', [UserRole.ADMIN])) return;

    if(!newWarehouseData.name || !newWarehouseData.location) {
        alert("Lütfen depo adı ve konumunu giriniz.");
        return;
    }

    const newWarehouse: Warehouse = {
        id: `w_${Date.now()}`,
        name: newWarehouseData.name,
        location: newWarehouseData.location,
        capacity: newWarehouseData.capacity || 1000
    };

    setWarehouses(prev => [...prev, newWarehouse]);
    addLog('WAREHOUSE_CREATE', `Yeni depo oluşturuldu: ${newWarehouse.name}`, 'SUCCESS');
    setIsWarehouseModalOpen(false);
    setNewWarehouseData({ name: '', location: '', capacity: 0 });
  };

  // --- User Management Handlers ---
  const handleUpdateUser = (updatedUser: User) => {
    // Sadece Admin kullanıcıları düzenleyebilir
    if (!checkPermission('Kullanıcı Düzenleme', [UserRole.ADMIN])) return;

    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }

    addLog('USER_UPDATE', `Kullanıcı güncellendi: ${updatedUser.username} (Rol: ${updatedUser.role}, Aktif: ${updatedUser.isActive})`, 'INFO');
  };

  const handleCreateUser = (newUser: User) => {
    // Sadece Admin kullanıcı oluşturabilir
    if (!checkPermission('Kullanıcı Oluşturma', [UserRole.ADMIN])) return;

    setUsers(prev => [...prev, newUser]);
    addLog('USER_CREATE', `Yeni kullanıcı oluşturuldu: ${newUser.username}`, 'SUCCESS');
  };

  const handleDeleteUser = (userId: string) => {
    // Sadece Admin kullanıcı silebilir
    if (!checkPermission('Kullanıcı Silme', [UserRole.ADMIN])) return;

    if(confirm("Kullanıcıyı silmek istediğinize emin misiniz?")) {
      const user = users.find(u => u.id === userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      addLog('USER_DELETE', `Kullanıcı silindi: ${user?.username}`, 'WARNING');
    }
  };

  const handleUpdateSettings = (settings: any) => {
    // Herkes kendi ayarlarını değiştirebilir, rol kontrolüne gerek yok ama systemwide ayarlar varsa kontrol edilebilir
    if (currentUser) {
       const updatedUser = { ...currentUser, settings };
       setCurrentUser(updatedUser);
       // Also update within users array so it persists in mock session
       setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    }
  };

  // --- Main Render ---

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} existingUsers={users} onFailAttempt={handleFailLogin} />;
  }

  return (
    <div className={`flex h-screen w-screen font-sans ${currentUser?.settings.theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
      {/* Sidebar */}
      <Sidebar 
        currentView={currentView} 
        onChangeView={(view) => {
          setCurrentView(view);
          setSelectedWarehouse(null); // Reset warehouse selection on view change
          setWarehouseSearchTerm('');
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative transition-colors duration-300">
        {/* Top Header */}
        <header className={`${currentUser?.settings.theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} h-16 border-b flex items-center justify-between px-8 shadow-sm z-10 transition-colors`}>
          <h2 className={`text-xl font-bold tracking-tight ${currentUser?.settings.theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
            {currentView === 'DASHBOARD' && 'Yönetim Paneli'}
            {currentView === 'PRODUCTS' && 'Ürünler'}
            {currentView === 'STOCK_OPS' && 'Stok Hareketleri'}
            {currentView === 'WAREHOUSES' && 'Depo Listesi'}
            {currentView === 'USERS' && 'Kullanıcı Listesi'}
            {currentView === 'AI_INSIGHTS' && 'AI Asistanı'}
            {currentView === 'BULK_IMPORT' && 'Toplu Ürün Girişi'}
            {currentView === 'SETTINGS' && 'Ayarlar'}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400 font-mono">Trackly v1.0</span>
          </div>
        </header>

        {/* View Container */}
        <div className="flex-1 overflow-hidden relative">
          {currentView === 'DASHBOARD' && (
            <Dashboard products={products} transactions={transactions} warehouses={warehouses} />
          )}
          
          {currentView === 'PRODUCTS' && (
            <Products 
              products={products} 
              warehouses={warehouses}
              currentUser={currentUser}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onArchiveProduct={handleArchiveProduct}
            />
          )}

          {currentView === 'STOCK_OPS' && (
            <StockOperations 
              products={products}
              warehouses={warehouses}
              currentUser={currentUser}
              onTransaction={handleTransaction}
            />
          )}

          {currentView === 'AI_INSIGHTS' && (
            <AIInsights 
              products={products}
              warehouses={warehouses}
              transactions={transactions}
            />
          )}

          {currentView === 'BULK_IMPORT' && (
             <BulkImport 
               existingProducts={products}
               warehouses={warehouses}
               onImport={handleBulkImport}
             />
          )}

          {/* SETTINGS VIEW: Only accessible if Sidebar shows it (Admin) */}
          {currentView === 'SETTINGS' && (
            <Settings 
              currentUser={currentUser}
              users={users}
              onUpdateSettings={handleUpdateSettings}
              onUpdateUser={handleUpdateUser}
              onCreateUser={handleCreateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {/* USERS VIEW: Read-Only List (Supervisor uses this to view staff) */}
          {currentView === 'USERS' && (
            <div className="p-8">
               <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                 <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Kullanıcı Listesi</h3>
                    <div className="text-xs text-slate-500">
                      Toplam {users.length} Kullanıcı
                    </div>
                 </div>
                 <table className="w-full text-left">
                   <thead className="bg-slate-50 text-slate-500 text-sm">
                     <tr>
                       <th className="px-6 py-4">Kullanıcı</th>
                       <th className="px-6 py-4">Kullanıcı Adı</th>
                       <th className="px-6 py-4">Rol</th>
                       <th className="px-6 py-4">Atanan Depo</th>
                       <th className="px-6 py-4">Durum</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {users.map(u => (
                       <tr key={u.id} className="hover:bg-slate-50">
                         <td className="px-6 py-4 flex items-center gap-3">
                           <img src={u.avatar} className="w-8 h-8 rounded-full" alt="" />
                           <span className="font-medium text-slate-900">{u.name}</span>
                         </td>
                         <td className="px-6 py-4 text-slate-600">{u.username}</td>
                         <td className="px-6 py-4">
                           <span className={`px-2 py-1 rounded text-xs font-semibold 
                             ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 
                               u.role === 'WAREHOUSE_MANAGER' ? 'bg-amber-100 text-amber-700' :
                               u.role === 'VIEWER' ? 'bg-gray-100 text-gray-600' :
                               'bg-blue-100 text-blue-700'}`}>
                             {u.role}
                           </span>
                         </td>
                         <td className="px-6 py-4 text-sm text-slate-500">
                           {u.assignedWarehouseId ? warehouses.find(w => w.id === u.assignedWarehouseId)?.name : '-'}
                         </td>
                         <td className="px-6 py-4">
                            {u.isActive 
                              ? <span className="text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-100">Aktif</span>
                              : <span className="text-red-600 text-xs font-bold bg-red-50 px-2 py-1 rounded border border-red-100">Pasif</span>
                            }
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 {currentUser?.role !== UserRole.ADMIN && (
                    <div className="p-4 bg-amber-50 text-amber-800 text-xs text-center border-t border-amber-100">
                       <Shield className="w-3 h-3 inline mr-1" />
                       Bu liste sadece görüntüleme amaçlıdır. Kullanıcı ekleme/silme yetkisi <strong>Yönetici (Admin)</strong> rolüne aittir.
                    </div>
                 )}
               </div>
            </div>
          )}

          {currentView === 'WAREHOUSES' && (
            !selectedWarehouse ? (
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-bold text-slate-800">Depo Listesi</h2>
                   {currentUser?.role === UserRole.ADMIN && (
                      <button 
                        onClick={() => setIsWarehouseModalOpen(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                      >
                         <Plus className="w-5 h-5" /> Yeni Depo Ekle
                      </button>
                   )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {warehouses.map(w => {
                    const totalItems = products.reduce((acc, p) => acc + (p.stockByWarehouse[w.id] || 0), 0);
                    const totalValue = products.reduce((acc, p) => acc + ((p.stockByWarehouse[w.id] || 0) * p.price), 0);
                    
                    return (
                      <div 
                        key={w.id} 
                        onClick={() => setSelectedWarehouse(w)}
                        className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-blue-300"
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                            <Factory className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-slate-800 group-hover:text-blue-700 transition-colors">{w.name}</h3>
                            <p className="text-sm text-slate-500">{w.location}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                           <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                              <span className="text-sm text-slate-500">Kapasite</span>
                              <span className="font-mono font-bold text-slate-700">{w.capacity} birim</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-slate-500">Mevcut Stok</span>
                              <span className="font-bold text-slate-700">{totalItems} adet</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-slate-500">Stok Değeri</span>
                              <span className="font-bold text-slate-700">₺{totalValue.toLocaleString('tr-TR')}</span>
                            </div>
                        </div>
                        <div className="mt-4 text-center text-sm text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                           Detayları Gör &rarr;
                        </div>
                      </div>
                    );
                })}
                </div>

                {/* Create Warehouse Modal */}
                {isWarehouseModalOpen && (
                   <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                     <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
                       <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                         <h3 className="text-lg font-bold text-slate-800">Yeni Depo Ekle</h3>
                         <button onClick={() => setIsWarehouseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                           <X className="w-6 h-6" />
                         </button>
                       </div>
                       <form onSubmit={handleCreateWarehouse}>
                         <div className="p-6 space-y-4">
                           <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Depo Adı</label>
                             <div className="relative">
                               <Factory className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                               <input 
                                 type="text" 
                                 className="w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                                 placeholder="Örn: Kuzey Depo"
                                 value={newWarehouseData.name}
                                 onChange={e => setNewWarehouseData({...newWarehouseData, name: e.target.value})}
                                 required
                               />
                             </div>
                           </div>
                           <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Konum / Lokasyon</label>
                             <div className="relative">
                               <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                               <input 
                                 type="text" 
                                 className="w-full border rounded-lg pl-10 pr-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                                 placeholder="Örn: İstanbul, Ümraniye"
                                 value={newWarehouseData.location}
                                 onChange={e => setNewWarehouseData({...newWarehouseData, location: e.target.value})}
                                 required
                               />
                             </div>
                           </div>
                           <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Kapasite (Birim)</label>
                             <input 
                               type="number" 
                               className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                               placeholder="1000"
                               value={newWarehouseData.capacity || ''}
                               onChange={e => setNewWarehouseData({...newWarehouseData, capacity: parseInt(e.target.value)})}
                             />
                           </div>
                         </div>
                         <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 rounded-b-xl">
                            <button type="button" onClick={() => setIsWarehouseModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg">İptal</button>
                            <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/30">Oluştur</button>
                         </div>
                       </form>
                     </div>
                   </div>
                )}
              </div>
            ) : (
               <div className="p-6 h-full flex flex-col">
                  {/* Detail View Header */}
                  <div className="flex items-center gap-4 mb-6">
                     <button 
                       onClick={() => setSelectedWarehouse(null)}
                       className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600"
                     >
                       <ArrowLeft className="w-6 h-6" />
                     </button>
                     <div>
                       <h2 className="text-2xl font-bold text-slate-800">{selectedWarehouse.name}</h2>
                       <p className="text-slate-500">{selectedWarehouse.location} &bull; Stok Detay Raporu</p>
                     </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input 
                          type="text" 
                          placeholder="Bu depoda ürün ara..."
                          className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                          value={warehouseSearchTerm}
                          onChange={(e) => setWarehouseSearchTerm(e.target.value)}
                        />
                     </div>
                  </div>

                  {/* Product Table */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex-1 overflow-hidden flex flex-col">
                     <div className="overflow-auto flex-1">
                       <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0">
                            <tr>
                              <th className="px-6 py-4">Ürün</th>
                              <th className="px-6 py-4">SKU</th>
                              <th className="px-6 py-4">Kategori</th>
                              <th className="px-6 py-4">Bu Depodaki Stok</th>
                              <th className="px-6 py-4">Birim Fiyat</th>
                              <th className="px-6 py-4">Toplam Değer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {products
                              .filter(p => {
                                 const stock = p.stockByWarehouse[selectedWarehouse.id] || 0;
                                 const matchesSearch = p.name.toLowerCase().includes(warehouseSearchTerm.toLowerCase()) || 
                                                       p.sku.toLowerCase().includes(warehouseSearchTerm.toLowerCase());
                                 return stock > 0 && matchesSearch;
                              })
                              .map(p => {
                                 const stock = p.stockByWarehouse[selectedWarehouse.id] || 0;
                                 return (
                                   <tr key={p.id} className="hover:bg-slate-50">
                                      <td className="px-6 py-4 flex items-center gap-3">
                                         <img src={p.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200" />
                                         <span className="font-medium text-slate-900">{p.name}</span>
                                      </td>
                                      <td className="px-6 py-4 font-mono text-slate-500">{p.sku}</td>
                                      <td className="px-6 py-4 text-slate-600">{p.category}</td>
                                      <td className="px-6 py-4">
                                         <span className="text-blue-700 font-bold bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                                            {stock} adet
                                         </span>
                                      </td>
                                      <td className="px-6 py-4 text-slate-700">₺{p.price.toFixed(2)}</td>
                                      <td className="px-6 py-4 font-medium text-slate-800">₺{(stock * p.price).toFixed(2)}</td>
                                   </tr>
                                 );
                              })}
                          </tbody>
                       </table>
                       {products.filter(p => (p.stockByWarehouse[selectedWarehouse.id] || 0) > 0).length === 0 && (
                          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                             <Package className="w-12 h-12 mb-3 opacity-20" />
                             <p>Bu depoda henüz ürün bulunmuyor.</p>
                          </div>
                       )}
                     </div>
                  </div>
               </div>
            )
          )}
        </div>
      </main>
    </div>
  );
};

export default App;