import React, { useState, useRef } from 'react';
import { Product, Warehouse, User, UserRole } from '../types';
import { Search, Plus, Filter, Edit2, Archive, Trash2, X, Package, Shield, Upload, Image as ImageIcon, Lock } from 'lucide-react';

interface ProductsProps {
  products: Product[];
  warehouses: Warehouse[];
  currentUser: User | null;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onArchiveProduct: (id: string) => void;
}

export const Products: React.FC<ProductsProps> = ({ 
  products, warehouses, currentUser, onAddProduct, onUpdateProduct, onDeleteProduct, onArchiveProduct 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Permission Logic
  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isSupervisor = currentUser?.role === UserRole.WAREHOUSE_MANAGER;
  
  // Can Manage (Add/Edit/Delete): Only Admin and Supervisor
  const canManage = isAdmin || isSupervisor;

  // Worker and Viewer are Read-Only for product definitions
  const isReadOnly = !canManage;

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', sku: '', category: '', price: 0, minStock: 0, stockByWarehouse: {}, description: ''
  });

  const filteredProducts = products.filter(p => 
    (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
     p.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
    !p.isArchived
  );

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
    } else {
      setEditingProduct(null);
      const initialStocks: Record<string, number> = {};
      warehouses.forEach(w => initialStocks[w.id] = 0);
      setFormData({ 
        name: '', sku: '', category: 'Genel', price: 0, minStock: 10, weight: 0,
        description: '', imageUrl: 'https://picsum.photos/200/200',
        stockByWarehouse: initialStocks 
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku) return; 

    const productToSave = {
      ...formData,
      id: editingProduct ? editingProduct.id : Date.now().toString(),
      isArchived: false
    } as Product;

    if (editingProduct) {
      onUpdateProduct(productToSave);
    } else {
      onAddProduct(productToSave);
    }
    setIsModalOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Ürün Yönetimi</h2>
          {isReadOnly && (
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
              <Lock className="w-3 h-3"/> Görüntüleme Modu (Yetki Sınırlı)
            </p>
          )}
        </div>
        {canManage && (
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Yeni Ürün Ekle
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Ürün adı, SKU veya kategori ara..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
          <Filter className="w-4 h-4" /> Filtrele
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4">Ürün Detayı</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Toplam Stok</th>
                <th className="px-6 py-4">Fiyat</th>
                {canManage && <th className="px-6 py-4 text-right">İşlemler</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const totalStock = Object.values(product.stockByWarehouse).reduce((a: number, b: number) => a + b, 0);
                const isLowStock = totalStock < product.minStock;

                return (
                  <tr key={product.id} className="hover:bg-slate-50 group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-slate-200 border border-slate-100" />
                        <div>
                          <p className="font-medium text-slate-900">{product.name}</p>
                          {isLowStock && (
                            <span className="text-xs text-red-500 flex items-center gap-1 font-medium mt-0.5">
                              ⚠️ Kritik Stok
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono">{product.sku}</td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs">{product.category}</span>
                    </td>
                    <td className={`px-6 py-4 font-bold ${isLowStock ? 'text-red-600' : 'text-slate-700'}`}>
                      {totalStock}
                    </td>
                    <td className="px-6 py-4 text-slate-900">₺{product.price.toFixed(2)}</td>
                    {canManage && (
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenModal(product)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Düzenle">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => onArchiveProduct(product.id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg" title="Arşivle">
                            <Archive className="w-4 h-4" />
                          </button>
                          <button onClick={() => onDeleteProduct(product.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Sil">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <Package className="w-12 h-12 mb-2 opacity-20" />
              <p>Ürün bulunamadı.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-xl font-bold text-slate-800">
                {editingProduct ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Image Upload Section */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative w-24 h-24 group">
                   <img 
                     src={formData.imageUrl} 
                     alt="Preview" 
                     className="w-full h-full object-cover rounded-xl border-2 border-slate-200"
                   />
                   <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <ImageIcon className="w-8 h-8 text-white" />
                   </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Ürün Fotoğrafı</label>
                   <p className="text-xs text-slate-500 mb-3">JPG, PNG formatında max 5MB.</p>
                   <input 
                     type="file" 
                     accept="image/*"
                     ref={fileInputRef}
                     onChange={handleImageUpload}
                     className="hidden" 
                   />
                   <button 
                     onClick={() => fileInputRef.current?.click()}
                     className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                   >
                     <Upload className="w-4 h-4" /> Fotoğraf Yükle
                   </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ürün Adı</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Örn: Kablosuz Mouse"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">SKU (Stok Kodu)</label>
                  <input 
                    type="text" 
                    value={formData.sku} 
                    onChange={e => setFormData({...formData, sku: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                    placeholder="Örn: GM-001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                  <input 
                    type="text" 
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Örn: Elektronik"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fiyat (₺)</label>
                  <input 
                    type="number" 
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Kritik Stok Seviyesi</label>
                  <input 
                    type="number" 
                    value={formData.minStock} 
                    onChange={e => setFormData({...formData, minStock: Number(e.target.value)})}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="col-span-2">
                   <label className="block text-sm font-medium text-slate-700 mb-1">Açıklama</label>
                   <textarea
                     value={formData.description}
                     onChange={e => setFormData({...formData, description: e.target.value})}
                     className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none"
                     placeholder="Ürün hakkında kısa bir açıklama..."
                   ></textarea>
                </div>
              </div>
              
              {!editingProduct && (
                 <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mt-4">
                    <p className="text-sm text-blue-800 font-medium mb-2">Başlangıç Stokları (Opsiyonel)</p>
                    <div className="grid grid-cols-2 gap-2">
                       {warehouses.map(w => (
                         <div key={w.id} className="flex items-center justify-between">
                            <span className="text-sm text-blue-700 truncate mr-2">{w.name}</span>
                            <input 
                              type="number" 
                              className="w-20 border border-blue-200 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                              placeholder="0"
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setFormData(prev => ({
                                  ...prev,
                                  stockByWarehouse: {
                                    ...prev.stockByWarehouse,
                                    [w.id]: val
                                  }
                                }))
                              }}
                            />
                         </div>
                       ))}
                    </div>
                 </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-700 font-medium hover:bg-slate-100 rounded-lg transition-colors"
              >
                İptal
              </button>
              <button 
                onClick={handleSave}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};