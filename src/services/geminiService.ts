import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TasrifRow {
  dhamir: string;
  arab: string;
  arti: string;
}

export interface AnalysisResult {
  root: string;
  wazan: string;
  type: string;
  classification: string;
  madhi: TasrifRow[];
  mudhori: TasrifRow[];
  amr: TasrifRow[];
  nahi: TasrifRow[];
  masdar: string[];
  isimFail: string[];
  isimMaful: string[];
  isimZaman: string[];
  isimMakan: string[];
  explanation?: string;
}

export async function analyzeArabicWord(word: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Analisis kata bahasa Arab berikut: "${word}". 
    Berikan analisis morfologi lengkap sesuai instruksi:
    1. Akar kata (الجذر)
    2. Wazan fi'il
    3. Jenis fi'il
    4. Shohih atau mu'tal
    5. Tashrif lengkap 14 dhamir untuk Madhi dan Mudhori'.
    6. Bentuk Amr, Nahi, Masdar, Isim Fa'il, Isim Maf'ul, Isim Zaman, Isim Makan.
    7. Gunakan harakat lengkap dan sempurna.
    8. Sertakan arti dalam Bahasa Indonesia.
    
    Jika kata tersebut bukan fi'il, lacak akarnya dan tampilkan tashrif dari fi'il asalnya.
    Jika kata tidak ditemukan atau tidak memiliki akar fi'il, jelaskan secara ilmiah di field 'explanation'.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          root: { type: Type.STRING },
          wazan: { type: Type.STRING },
          type: { type: Type.STRING },
          classification: { type: Type.STRING },
          madhi: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dhamir: { type: Type.STRING },
                arab: { type: Type.STRING },
                arti: { type: Type.STRING }
              },
              required: ["dhamir", "arab", "arti"]
            }
          },
          mudhori: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dhamir: { type: Type.STRING },
                arab: { type: Type.STRING },
                arti: { type: Type.STRING }
              },
              required: ["dhamir", "arab", "arti"]
            }
          },
          amr: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dhamir: { type: Type.STRING },
                arab: { type: Type.STRING },
                arti: { type: Type.STRING }
              }
            }
          },
          nahi: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dhamir: { type: Type.STRING },
                arab: { type: Type.STRING },
                arti: { type: Type.STRING }
              }
            }
          },
          masdar: { type: Type.ARRAY, items: { type: Type.STRING } },
          isimFail: { type: Type.ARRAY, items: { type: Type.STRING } },
          isimMaful: { type: Type.ARRAY, items: { type: Type.STRING } },
          isimZaman: { type: Type.ARRAY, items: { type: Type.STRING } },
          isimMakan: { type: Type.ARRAY, items: { type: Type.STRING } },
          explanation: { type: Type.STRING }
        },
        required: ["root", "wazan", "type", "classification"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Gagal menganalisis kata. Silakan coba lagi.");
  }
}
