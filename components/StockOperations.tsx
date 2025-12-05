import React, { useState } from 'react';
import { Product, Warehouse, TransactionType, User, UserRole } from '../types';
import { ArrowRight, ArrowDownLeft, ArrowUpRight, ArrowRightLeft, ShieldAlert } from 'lucide-react';

interface StockOperationsProps {
  products: Product[];
  warehouses: Warehouse[];
  currentUser: User | null;
  onTransaction: (type: TransactionType, productId: string, quantity: number, fromWid: string | undefined, toWid: string | undefined, notes: string) => void;
}

export const StockOperations: React.FC<StockOperationsProps> = ({ products, warehouses, currentUser, onTransaction }) => {
  const [activeTab, setActiveTab] = useState<TransactionType>(TransactionType.IN);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [fromWarehouse, setFromWarehouse] = useState<string>(warehouses[0]?.id || '');
  const [toWarehouse, setToWarehouse] = useState<string>(warehouses[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // --- ACCESS CHECK ---
  // Viewer rolü (VIEWER) kesinlikle bu ekranı göremez/işlem yapamaz.
  if (currentUser?.role === UserRole.VIEWER) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-50 text-center">
        <div className="bg-red-100 p-6 rounded-full mb-4">
          <ShieldAlert className="w-12 h-12 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Erişim Engellendi</h2>
        <p className="text-slate-500 max-w-md">
          Bu sayfayı görüntüleme ve işlem yapma yetkiniz bulunmamaktadır. 
          Lütfen yetki değişikliği için sistem yöneticiniz ile iletişime geçin.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || quantity <= 0) {
      setMessage({ type: 'error', text: 'Lütfen geçerli bir ürün ve miktar giriniz.' });
      return;
    }

    if (activeTab === TransactionType.TRANSFER && fromWarehouse === toWarehouse) {
      setMessage({ type: 'error', text: 'Kaynak ve hedef depo aynı olamaz.' });
      return;
    }

    // Check availability for OUT and TRANSFER
    if (activeTab === TransactionType.OUT || activeTab === TransactionType.TRANSFER) {
      const product = products.find(p => p.id === selectedProduct);
      if (product) {
        // Correct mapping for OUT: Usually OUT comes FROM a warehouse.
        // My UI uses 'toWarehouse' dropdown for single select. Let's fix semantics.
        const actualSourceId = activeTab === TransactionType.OUT ? toWarehouse : fromWarehouse;

        const currentStock = product.stockByWarehouse[actualSourceId] || 0;
        if (currentStock < quantity) {
           setMessage({ type: 'error', text: `Yetersiz stok! Mevcut: ${currentStock}` });
           return;
        }
      }
    }

    // Call parent handler
    if (activeTab === TransactionType.IN) {
      onTransaction(TransactionType.IN, selectedProduct, quantity, undefined, toWarehouse, notes);
    } else if (activeTab === TransactionType.OUT) {
      onTransaction(TransactionType.OUT, selectedProduct, quantity, toWarehouse, undefined, notes);
    } else if (activeTab === TransactionType.TRANSFER) {
      onTransaction(TransactionType.TRANSFER, selectedProduct, quantity, fromWarehouse, toWarehouse, notes);
    }

    setMessage({ type: 'success', text: 'İşlem başarıyla gerçekleştirildi.' });
    setQuantity(1);
    setNotes('');
    
    // Clear message after 3s
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="p-6 h-full flex flex-col items-center justify-center bg-gray-50/50">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Header Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-100">
          <button
            onClick={() => setActiveTab(TransactionType.IN)}
            className={`py-4 flex flex-col items-center justify-center gap-1 transition-colors ${activeTab === TransactionType.IN ? 'bg-emerald-50 text-emerald-600 border-b-2 border-emerald-500' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <ArrowDownLeft className="w-6 h-6" />
            <span className="font-semibold">Stok Girişi</span>
          </button>
          <button
            onClick={() => setActiveTab(TransactionType.OUT)}
            className={`py-4 flex flex-col items-center justify-center gap-1 transition-colors ${activeTab === TransactionType.OUT ? 'bg-red-50 text-red-600 border-b-2 border-red-500' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <ArrowUpRight className="w-6 h-6" />
            <span className="font-semibold">Stok Çıkışı</span>
          </button>
          <button
            onClick={() => setActiveTab(TransactionType.TRANSFER)}
            className={`py-4 flex flex-col items-center justify-center gap-1 transition-colors ${activeTab === TransactionType.TRANSFER ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <ArrowRightLeft className="w-6 h-6" />
            <span className="font-semibold">Transfer</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Product Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Ürün Seçin</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                required
              >
                <option value="">-- Ürün Seçiniz --</option>
                {products.filter(p => !p.isArchived).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.sku} - {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Miktar</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            {/* Warehouses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeTab === TransactionType.TRANSFER && (
                 <div className="col-span-1 md:col-span-1">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Kaynak Depo</label>
                  <select
                    value={fromWarehouse}
                    onChange={(e) => setFromWarehouse(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              )}

              <div className={activeTab === TransactionType.TRANSFER ? "col-span-1 md:col-span-1" : "col-span-2"}>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {activeTab === TransactionType.IN ? 'Hedef Depo' : 
                   activeTab === TransactionType.OUT ? 'Kaynak Depo' : 
                   'Hedef Depo'}
                </label>
                <select
                  value={toWarehouse}
                  onChange={(e) => setToWarehouse(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Açıklama / Not</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="İşlem açıklaması (opsiyonel)"
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none"
              />
            </div>

            {/* Feedback Message */}
            {message && (
              <div className={`p-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {message.text}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-4 rounded-lg text-white font-bold text-lg shadow-lg transition-transform active:scale-[0.98] 
                ${activeTab === TransactionType.IN ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30' : 
                  activeTab === TransactionType.OUT ? 'bg-red-600 hover:bg-red-700 shadow-red-500/30' : 
                  'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30'}`}
            >
              {activeTab === TransactionType.IN ? 'Stok Girişini Onayla' : 
               activeTab === TransactionType.OUT ? 'Stok Çıkışını Onayla' : 
               'Transferi Onayla'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};