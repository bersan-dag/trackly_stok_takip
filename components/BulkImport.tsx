import React, { useState } from 'react';
import { Product, Warehouse } from '../types';
import { UploadCloud, FileSpreadsheet, AlertTriangle, CheckCircle, Copy, Play } from 'lucide-react';

interface BulkImportProps {
  existingProducts: Product[];
  warehouses: Warehouse[];
  onImport: (products: Product[]) => void;
}

export const BulkImport: React.FC<BulkImportProps> = ({ existingProducts, warehouses, onImport }) => {
  const [csvInput, setCsvInput] = useState('');
  const [parsedProducts, setParsedProducts] = useState<Product[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [step, setStep] = useState<'INPUT' | 'PREVIEW'>('INPUT');

  // Dinamik olarak depo ID'lerini başlık olarak ekleyelim
  const warehouseHeaders = warehouses.map(w => w.id).join(',');
  const warehouseExampleValues = warehouses.map(() => '10').join(',');

  const exampleCSV = `name,sku,category,price,minStock,weight,description,${warehouseHeaders}
Ofis Sandalyesi,MOB-101,Mobilya,2500,5,12.5,"Ergonomik, siyah fileli koltuk",${warehouseExampleValues}
Mekanik Klavye,ELE-202,Elektronik,1200,10,1.2,"RGB Işıklı, Blue Switch",${warehouseExampleValues}`;

  const handleLoadTemplate = () => {
    setCsvInput(exampleCSV);
    setErrors([]);
  };

  // Basit CSV Satır Ayrıştırıcı (Tırnak içindeki virgülleri yoksayar)
  const parseCSVLine = (text: string) => {
    const result: string[] = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(cell.trim());
        cell = '';
      } else {
        cell += char;
      }
    }
    result.push(cell.trim());
    return result;
  };

  const handleParse = () => {
    setErrors([]);
    const input = csvInput.trim();

    if (!input) {
      setErrors(['Lütfen CSV verisi giriniz.']);
      return;
    }

    const lines = input.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) {
      setErrors(['CSV formatı hatalı: En az bir başlık satırı ve bir veri satırı olmalıdır.']);
      return;
    }

    // 1. Başlıkları Çözümle
    const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase().replace(/['"]/g, ''));
    
    if (!headers.includes('sku') || !headers.includes('name')) {
      setErrors(['CSV Başlık Hatası: "sku" ve "name" sütunları zorunludur.']);
      return;
    }

    const validProducts: Product[] = [];
    const newErrors: string[] = [];

    // 2. Satırları İşle
    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i];
      const values = parseCSVLine(currentLine);

      if (values.length !== headers.length) {
        newErrors.push(`Satır #${i + 1}: Sütun sayısı başlık ile uyuşmuyor. (Beklenen: ${headers.length}, Bulunan: ${values.length})`);
        continue;
      }

      const row: any = {};
      headers.forEach((header, index) => {
        // Tırnak işaretlerini temizle
        let val = values[index];
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1);
        }
        row[header] = val;
      });

      // Zorunlu Alan Kontrolü
      if (!row.sku || !row.name) {
        newErrors.push(`Satır #${i + 1}: Ürün Adı veya SKU eksik.`);
        continue;
      }

      // Mükerrer Kayıt Kontrolü
      if (existingProducts.some(p => p.sku === row.sku)) {
        newErrors.push(`Satır #${i + 1}: SKU '${row.sku}' zaten sistemde kayıtlı.`);
        continue;
      }

      // Stokları Eşleştir
      const stockByWarehouse: Record<string, number> = {};
      warehouses.forEach(w => {
        // CSV'de depo ID'si başlık olarak varsa o değeri al, yoksa 0
        if (Object.prototype.hasOwnProperty.call(row, w.id)) {
           stockByWarehouse[w.id] = parseInt(row[w.id]) || 0;
        } else {
           stockByWarehouse[w.id] = 0;
        }
      });

      validProducts.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: row.name,
        sku: row.sku,
        category: row.category || 'Genel',
        price: parseFloat(row.price) || 0,
        weight: parseFloat(row.weight) || 0,
        minStock: parseInt(row.minstock) || 0, // header lowercase olduğu için minstock
        description: row.description || '',
        imageUrl: row.imageurl || 'https://picsum.photos/200',
        isArchived: false,
        stockByWarehouse: stockByWarehouse
      });
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
    }

    if (validProducts.length > 0) {
      setParsedProducts(validProducts);
      setStep('PREVIEW');
    } else if (newErrors.length === 0) {
      setErrors(['İçe aktarılacak geçerli veri bulunamadı.']);
    }
  };

  const handleFinalImport = () => {
    onImport(parsedProducts);
    setCsvInput('');
    setParsedProducts([]);
    setStep('INPUT');
  };

  return (
    <div className="p-8 max-w-6xl mx-auto h-full flex flex-col overflow-hidden">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <UploadCloud className="w-8 h-8 text-blue-600" />
          Toplu Ürün Girişi (CSV)
        </h2>
        <p className="text-slate-500 mt-1">
          Excel veya CSV formatındaki verilerinizi kopyalayıp yapıştırarak sisteme hızlıca yükleyin.
        </p>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        
        {/* Step Indicator */}
        <div className="flex border-b border-slate-100">
          <div className={`flex-1 p-4 text-center font-medium border-b-2 ${step === 'INPUT' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-400'}`}>
            1. Veri Girişi
          </div>
          <div className={`flex-1 p-4 text-center font-medium border-b-2 ${step === 'PREVIEW' ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-400'}`}>
            2. Önizleme ve Onay
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          
          {step === 'INPUT' && (
            <div className="flex flex-col h-full gap-4">
               <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 flex justify-between items-center border border-blue-100">
                 <div className="flex items-center gap-2">
                   <FileSpreadsheet className="w-5 h-5" />
                   <span>Verilerinizi (CSV formatında) aşağıdaki alana yapıştırın. İlk satır başlık olmalıdır.</span>
                 </div>
                 <button 
                   onClick={handleLoadTemplate}
                   className="flex items-center gap-1 bg-white px-3 py-1.5 rounded border border-blue-200 hover:bg-blue-100 transition-colors shadow-sm text-xs font-bold"
                 >
                   <Copy className="w-3 h-3" /> Örnek CSV Şablonu
                 </button>
               </div>
               
               <div className="text-xs text-slate-500 font-mono bg-slate-100 p-2 rounded border border-slate-200">
                  <span className="font-bold">Desteklenen Kolonlar:</span> name, sku, category, price, minStock, weight, description, imageUrl, {warehouses.map(w => w.id).join(', ')}
               </div>

               <textarea 
                 value={csvInput}
                 onChange={(e) => setCsvInput(e.target.value)}
                 className="flex-1 w-full p-4 font-mono text-xs md:text-sm bg-slate-900 text-emerald-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none shadow-inner whitespace-pre"
                 placeholder={`name,sku,category,price,${warehouses[0]?.id || 'w1'}\nKalem,KLM-001,Kırtasiye,15.50,100`}
                 spellCheck={false}
               />

               {errors.length > 0 && (
                 <div className="bg-red-50 p-4 rounded-lg border border-red-100 overflow-y-auto max-h-40">
                    <h4 className="font-bold text-red-800 flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4" /> Hata Raporu ({errors.length})
                    </h4>
                    <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                      {errors.map((err, idx) => <li key={idx}>{err}</li>)}
                    </ul>
                 </div>
               )}

               <div className="flex justify-end pt-2">
                 <button 
                   onClick={handleParse}
                   className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all flex items-center gap-2"
                 >
                   <Play className="w-4 h-4" /> CSV Verisini Analiz Et
                 </button>
               </div>
            </div>
          )}

          {step === 'PREVIEW' && (
            <div className="flex flex-col h-full">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg text-slate-800">İçe Aktarılacak Ürünler</h3>
                  <p className="text-sm text-slate-500">Toplam {parsedProducts.length} adet geçerli ürün bulundu.</p>
                </div>
                {errors.length > 0 && (
                  <div className="text-xs text-red-600 font-medium bg-red-50 px-3 py-1 rounded">
                    {errors.length} adet hatalı/mükerrer kayıt atlandı.
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 sticky top-0">
                    <tr>
                      <th className="p-3 border-b">SKU</th>
                      <th className="p-3 border-b">Ürün Adı</th>
                      <th className="p-3 border-b">Kategori</th>
                      <th className="p-3 border-b">Fiyat</th>
                      <th className="p-3 border-b">Stoklar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedProducts.map((p, idx) => (
                      <tr key={idx} className="border-b hover:bg-slate-50">
                        <td className="p-3 font-mono text-slate-500">{p.sku}</td>
                        <td className="p-3 font-medium text-slate-800">{p.name}</td>
                        <td className="p-3 text-slate-600">{p.category}</td>
                        <td className="p-3 text-slate-600">₺{p.price}</td>
                        <td className="p-3 text-xs">
                          {Object.entries(p.stockByWarehouse).map(([wid, qty]) => {
                             if(qty > 0) return <span key={wid} className="mr-2 px-1.5 py-0.5 bg-green-100 text-green-700 rounded">{wid}:{qty}</span>
                             return null;
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-slate-100 mt-4">
                <button 
                  onClick={() => setStep('INPUT')}
                  className="text-slate-500 hover:text-slate-800 font-medium px-4 py-2"
                >
                  &larr; Geri Dön ve Düzenle
                </button>
                <button 
                  onClick={handleFinalImport}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  {parsedProducts.length} Ürünü Sisteme Yükle
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};