import { ApiError, GoogleGenAI } from "@google/genai";
import type { Mesaj } from "./llm";

const MODELLER = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export async function geminiAkis(
  talimat: string,
  mesajlar: Mesaj[],
): Promise<AsyncIterable<string>> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const contents = mesajlar.map((m) => ({
    role: m.rol === "kullanici" ? "user" : "model",
    parts: [{ text: m.metin }],
  }));

  for (const model of MODELLER) {
    try {
      const akis = await ai.models.generateContentStream({
        model,
        contents,
        config: { systemInstruction: talimat, temperature: 0.2 },
      });

      async function* metinler() {
        for await (const parca of akis) {
          if (parca.text) yield parca.text;
        }
      }
      return metinler();
    } catch (hata) {
      const gecici =
        hata instanceof ApiError && [429, 503].includes(hata.status);
      if (!gecici) throw hata;
      console.warn(`${model} cevap vermedi (${hata.status}), sıradaki deneniyor`);
    }
  }
  throw new Error("Hiçbir model cevap vermedi");
}