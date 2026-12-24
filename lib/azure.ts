import OpenAI from "openai";
import type { Mesaj } from "./llm";

export async function azureAkis(
  talimat: string,
  mesajlar: Mesaj[],
): Promise<AsyncIterable<string>> {
  const istemci = new OpenAI({
    baseURL: process.env.AZURE_OPENAI_ENDPOINT,
    apiKey: process.env.AZURE_OPENAI_API_KEY,
  });

  const akis = await istemci.chat.completions.create({
    model: process.env.AZURE_OPENAI_DEPLOYMENT ?? "gpt-4.1-mini",
    messages: [
      { role: "system", content: talimat },
      ...mesajlar.map((m) => ({
        role: m.rol === "kullanici" ? ("user" as const) : ("assistant" as const),
        content: m.metin,
      })),
    ],
    temperature: 0.2,
    stream: true,
  });

  async function* metinler() {
    for await (const parca of akis) {
      const metin = parca.choices[0]?.delta?.content;
      if (metin) yield metin;
    }
  }
  return metinler();
}

export function geciciAzureHatasi(hata: unknown): boolean {
  if (!(hata instanceof OpenAI.APIError)) return false;
  return hata.status === undefined || hata.status === 429 || hata.status >= 500;
}