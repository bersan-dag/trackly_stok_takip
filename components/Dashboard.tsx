import React, { useMemo } from 'react';
import { Product, Transaction, Warehouse } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, Package, DollarSign } from 'lucide-react';

interface DashboardProps {
  products: Product[];
  transactions: Transaction[];
  warehouses: Warehouse[];
}

export const Dashboard: React.FC<DashboardProps> = ({ products, transactions, warehouses }) => {

  const stats = useMemo(() => {
    let totalStock = 0;
    let totalValue = 0;
    let lowStockCount = 0;

    products.forEach(p => {
      const pStock = (Object.values(p.stockByWarehouse) as number[]).reduce((a, b) => a + b, 0);
      totalStock += pStock;
      totalValue += pStock * p.price;
      if (pStock < p.minStock && !p.isArchived) lowStockCount++;
    });

    return { totalStock, totalValue, lowStockCount, productCount: products.length };
  }, [products]);

  const stockByWarehouseData = useMemo(() => {
    return warehouses.map(w => {
      let count = 0;
      products.forEach(p => {
        count += (p.stockByWarehouse[w.id] || 0);
      });
      return { name: w.name.split(' ')[0], value: count }; // Simplify name
    });
  }, [warehouses, products]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  const lowStockData = useMemo(() => {
    return products
      .filter(p => !p.isArchived && (Object.values(p.stockByWarehouse) as number[]).reduce((a, b) => a + b, 0) < p.minStock)
      .map(p => ({
        name: p.name.substring(0, 15) + '...',
        stock: (Object.values(p.stockByWarehouse) as number[]).reduce((a, b) => a + b, 0),
        min: p.minStock
      }))
      .slice(0, 5);
  }, [products]);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-20">
      <h2 className="text-2xl font-bold text-slate-800">Genel Bakış</h2>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Toplam Ürün</p>
            <p className="text-2xl font-bold text-slate-800">{stats.productCount}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Toplam Stok Adedi</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalStock}</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Kritik Stok</p>
            <p className="text-2xl font-bold text-red-600">{stats.lowStockCount}</p>
          </div>
          <div className="p-3 bg-red-50 rounded-lg text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Tahmini Değer</p>
            <p className="text-2xl font-bold text-slate-800">₺{stats.totalValue.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Depo Doluluk Oranları</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockByWarehouseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stockByWarehouseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Kritik Stoktaki Ürünler</h3>
          {lowStockData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lowStockData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={120} tick={{fontSize: 12}} />
                  <RechartsTooltip cursor={{fill: '#fee2e2'}} />
                  <Bar dataKey="stock" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} name="Mevcut Stok" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400 flex-col">
              <Package className="w-12 h-12 mb-2 opacity-20" />
              <p>Tüm stok seviyeleri normal.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Son Hareketler</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50">
              <tr>
                <th className="px-6 py-3">Tarih</th>
                <th className="px-6 py-3">İşlem</th>
                <th className="px-6 py-3">Ürün</th>
                <th className="px-6 py-3">Miktar</th>
                <th className="px-6 py-3">Kullanıcı</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((t) => {
                 const product = products.find(p => p.id === t.productId);
                 return (
                  <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{new Date(t.date).toLocaleDateString('tr-TR')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold
                        ${t.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 
                          t.type === 'OUT' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                        {t.type === 'IN' ? 'GİRİŞ' : t.type === 'OUT' ? 'ÇIKIŞ' : 'TRANSFER'}
                      </span>
                    </td>
                    <td className="px-6 py-4">{product?.name || 'Bilinmeyen Ürün'}</td>
                    <td className="px-6 py-4 font-bold">{t.quantity}</td>
                    <td className="px-6 py-4">{t.userId}</td> 
                  </tr>
                 );
              })}
            </tbody>
          </table>
          {transactions.length === 0 && (
            <div className="p-6 text-center text-slate-500">Henüz bir işlem kaydı bulunmuyor.</div>
          )}
        </div>
      </div>
    </div>
  );
};