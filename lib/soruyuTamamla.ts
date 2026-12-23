import { GoogleGenAI } from "@google/genai";
import type { Mesaj } from "./llm";

const MODEL = "gemini-3.5-flash-lite";

const TALIMAT = `Konuşmadaki SON soruyu, tek başına okununca anlaşılacak şekilde yeniden yaz.
- Eksik konuyu önceki mesajlardan tamamla.
- Soru zaten anlaşılırsa aynen yaz.
- Soruyu cevaplama, sadece soruyu yaz.`;

export async function soruyuTamamla(mesajlar: Mesaj[]): Promise<string> {
  const sonSoru = mesajlar[mesajlar.length - 1].metin;
  if (mesajlar.length === 1) return sonSoru;

  const konusma = mesajlar
    .slice(-5)
    .map((m) => `${m.rol}: ${m.metin}`)
    .join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const sonuc = await ai.models.generateContent({
      model: MODEL,
      contents: konusma,
      config: { systemInstruction: TALIMAT, temperature: 0 },
    });
    return sonuc.text?.trim() || sonSoru;
  } catch (hata) {
    console.warn("Soru tamamlanamadı, olduğu gibi aranıyor:", hata);
    return sonSoru;
  }
}