import React, { useState } from 'react';
import { Product, Transaction, Warehouse } from '../types';
import { analyzeStock } from '../services/geminiService';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';

interface AIInsightsProps {
  products: Product[];
  warehouses: Warehouse[];
  transactions: Transaction[];
}

export const AIInsights: React.FC<AIInsightsProps> = ({ products, warehouses, transactions }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeStock(products, warehouses, transactions);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto h-full flex flex-col">
      <div className="text-center mb-10">
        <div className="inline-block p-4 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 mb-4">
          <Sparkles className="w-10 h-10 text-purple-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Yapay Zeka Destekli Stok Analizi</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Gemini AI kullanarak stok durumunuzu analiz edin, kritik ürünleri belirleyin ve depo optimizasyonu için öneriler alın.
        </p>
      </div>

      {!analysis && !loading && (
        <div className="flex justify-center">
          <button
            onClick={handleAnalyze}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-3"
          >
            <Sparkles className="w-5 h-5" />
            Analizi Başlat
          </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-slate-600 font-medium animate-pulse">Veriler inceleniyor ve rapor oluşturuluyor...</p>
        </div>
      )}

      {analysis && !loading && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden animate-fade-in flex-1 flex flex-col">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 text-white flex justify-between items-center">
            <h3 className="font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5" /> Analiz Raporu
            </h3>
            <button 
              onClick={() => setAnalysis(null)} 
              className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors"
            >
              Temizle
            </button>
          </div>
          <div className="p-8 overflow-y-auto prose prose-slate max-w-none">
             <div className="whitespace-pre-line text-slate-700 leading-relaxed text-lg">
                {analysis}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};