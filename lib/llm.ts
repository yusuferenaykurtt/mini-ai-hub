import { ApiError, GoogleGenAI } from "@google/genai";

const MODELLER = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export type LlmCevabi = { cevap: string; model: string; token: number };

export async function llmCevap(soru: string): Promise<LlmCevabi> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  for (const model of MODELLER) {
    try {
      const sonuc = await ai.models.generateContent({
        model,
        contents: soru,
        config: {
          systemInstruction:
            "Sen bir şirket içi asistansın. Kısa ve net cevap ver. Bilmiyorsan bilmediğini söyle.",
          temperature: 0.2,
        },
      });
      return {
        cevap: sonuc.text ?? "",
        model,
        token: sonuc.usageMetadata?.totalTokenCount ?? 0,
      };
    } catch (hata) {
      const gecici =
        hata instanceof ApiError && [429, 503].includes(hata.status);
      if (!gecici) throw hata;
      console.warn(`${model} cevap vermedi (${hata.status}), sıradaki deneniyor`);
    }
  }
  throw new Error("Hiçbir model cevap vermedi");
}