import { azureAkis, geciciAzureHatasi } from "./azure";
import { geminiAkis } from "./gemini";
import type { Parca } from "./parcala";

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

export async function llmAkis(
  mesajlar: Mesaj[],
  parcalar: Parca[],
    calisanId: number,
): Promise<AsyncIterable<string>> {
  const talimat = systemPrompt(parcalar);

  if (!process.env.AZURE_OPENAI_ENDPOINT) {
    return geminiAkis(talimat, mesajlar);
  }

  try {
        const akis = await azureAkis(talimat, mesajlar, calisanId);
    console.log("Cevaplayan: Azure OpenAI");
    return akis;
  } catch (hata) {
    if (!geciciAzureHatasi(hata)) throw hata;
    console.warn("Azure şu an cevap vermiyor, Gemini'ye geçiliyor:", hata);
    return geminiAkis(talimat, mesajlar);
  }
}