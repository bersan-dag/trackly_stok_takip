import { GoogleGenAI } from "@google/genai";
import { Product, Warehouse, Transaction } from '../types';

export const analyzeStock = async (
  products: Product[],
  warehouses: Warehouse[],
  transactions: Transaction[]
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
      console.error("API_KEY environment variable is missing.");
      return "Sistem yapılandırma hatası: API anahtarı bulunamadı.";
  }

  const ai = new GoogleGenAI({ apiKey });

  // Prepare a summary of the data for the model
  const dataSummary = {
    totalProducts: products.length,
    lowStockProducts: products.filter(p => {
       const total = Object.values(p.stockByWarehouse).reduce((a, b) => a + b, 0);
       return total < p.minStock;
    }).map(p => p.name),
    warehouses: warehouses.map(w => w.name),
    transactionCount: transactions.length,
    sampleProduct: products[0]
  };

  const prompt = `
    Sen uzman bir lojistik ve stok yönetimi danışmanısın. Aşağıdaki JSON verisi benim güncel stok durumumun bir özetidir.
    
    Veri:
    ${JSON.stringify(dataSummary, null, 2)}

    Lütfen bana stok yönetimi, kritik ürünler ve depo optimizasyonu hakkında 3-4 maddelik kısa, profesyonel ve eyleme geçirilebilir tavsiyeler ver. Türkçe cevapla.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analiz oluşturulamadı.";
  } catch (error) {
    console.error("Gemini Hatası:", error);
    return "Yapay zeka servisine bağlanırken bir hata oluştu. Lütfen API anahtarınızı kontrol edin.";
  }
};