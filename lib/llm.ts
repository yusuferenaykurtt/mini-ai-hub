import { ApiError, GoogleGenAI } from "@google/genai";

const MODELLER = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export type Mesaj = { rol: "kullanici" | "asistan"; metin: string };
export type LlmCevabi = { cevap: string; model: string; token: number };

export async function llmCevap(mesajlar: Mesaj[]): Promise<LlmCevabi> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const contents = mesajlar.map((m) => ({
    role: m.rol === "kullanici" ? "user" : "model",
    parts: [{ text: m.metin }],
  }));

  for (const model of MODELLER) {
    try {
      const sonuc = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction:
            "Sen bir şirket içi asistansın. Kısa ve net cevap ver. Bilmiyorsan bilmediğini söyle.",
          temperature: 0.2,
        },
      });
      return {
        cevap: sonuc.text || "Cevap üretemedim, tekrar dener misin?",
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