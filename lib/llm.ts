import { ApiError, GoogleGenAI } from "@google/genai";

const MODELLER = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export type Mesaj = { rol: "kullanici" | "asistan"; metin: string };

export async function llmAkis(mesajlar: Mesaj[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const contents = mesajlar.map((m) => ({
    role: m.rol === "kullanici" ? "user" : "model",
    parts: [{ text: m.metin }],
  }));

  for (const model of MODELLER) {
    try {
      return await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction:
            "Sen bir şirket içi asistansın. Kısa ve net cevap ver. Bilmiyorsan bilmediğini söyle.",
          temperature: 0.2,
        },
      });
    } catch (hata) {
      const gecici =
        hata instanceof ApiError && [429, 503].includes(hata.status);
      if (!gecici) throw hata;
      console.warn(`${model} cevap vermedi (${hata.status}), sıradaki deneniyor`);
    }
  }
  throw new Error("Hiçbir model cevap vermedi");
}