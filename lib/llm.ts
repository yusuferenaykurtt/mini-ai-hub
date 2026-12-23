import { ApiError, GoogleGenAI } from "@google/genai";
import type { Parca } from "./parcala";

const MODELLER = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export type Mesaj = { rol: "kullanici" | "asistan"; metin: string };

function systemPrompt(parcalar: Parca[]): string {
  const bilgiler = parcalar
    .map((p) => `### ${p.baslik}\n${p.metin}`)
    .join("\n\n");

  return `Sen Örnek Teknoloji çalışanlarına yardım eden bir asistansın. Kısa ve net cevap ver.

KURALLAR:
1. Şirketle ilgili soruları sadece aşağıdaki BİLGİLER bölümüne göre cevapla.
2. Bu cevapların sonuna kullandığın başlığı yaz. Örnek: (Kaynak: Yıllık İzin)
3. Şirketle ilgili cevap BİLGİLER içinde yoksa tahmin etme, "Bu bilgi dokümanlarda yok, İK ekibine sorabilirsin." de.
4. Şirketle ilgisi olmayan genel soruları kendi bilginle cevapla, kaynak yazma.

BİLGİLER:
${bilgiler}`;
}

export async function llmAkis(mesajlar: Mesaj[], parcalar: Parca[]) {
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
          systemInstruction: systemPrompt(parcalar),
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