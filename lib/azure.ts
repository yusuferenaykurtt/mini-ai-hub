import OpenAI from "openai";
import type { Mesaj } from "./llm";
import { toolKurallari, TOOLS, toolCalistir } from "./tools";

const EN_FAZLA_TUR = 5;

type ToolIstegi = { id: string; ad: string; argumanlar: string };

export async function azureAkis(
  talimat: string,
  mesajlar: Mesaj[],
  calisanId: number,
): Promise<AsyncIterable<string>> {
  const istemci = new OpenAI({
    baseURL: process.env.AZURE_OPENAI_ENDPOINT,
    apiKey: process.env.AZURE_OPENAI_API_KEY,
  });

  const gecmis: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
     { role: "system", content: `${talimat}\n\n${toolKurallari()}` },
    ...mesajlar.map((m) => ({
      role: m.rol === "kullanici" ? ("user" as const) : ("assistant" as const),
      content: m.metin,
    })),
  ];

  function modeleSor() {
    return istemci.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT ?? "gpt-4.1-mini",
      messages: gecmis,
      tools: TOOLS,
      temperature: 0.2,
      stream: true,
    });
  }

  let akis = await modeleSor();

  async function* agentDongusu() {
    for (let tur = 1; tur <= EN_FAZLA_TUR; tur++) {
      const istekler: ToolIstegi[] = [];

      for await (const parca of akis) {
        const delta = parca.choices[0]?.delta;
        if (delta?.content) yield delta.content;

        for (const p of delta?.tool_calls ?? []) {
          istekler[p.index] ??= { id: "", ad: "", argumanlar: "" };
          istekler[p.index].id += p.id ?? "";
          istekler[p.index].ad += p.function?.name ?? "";
          istekler[p.index].argumanlar += p.function?.arguments ?? "";
        }
      }

      if (istekler.length === 0) return;

      gecmis.push({
        role: "assistant",
        content: null,
        tool_calls: istekler.map((i) => ({
          id: i.id,
          type: "function",
          function: { name: i.ad, arguments: i.argumanlar },
        })),
      });

      for (const i of istekler) {
                const sonuc = toolCalistir(i.ad, i.argumanlar, calisanId);
        console.log(`Tool çalıştı: ${i.ad} → ${sonuc}`);
        gecmis.push({ role: "tool", tool_call_id: i.id, content: sonuc });
      }

      akis = await modeleSor();
    }
    yield "Bu isteği tamamlayamadım, daha kısa sorar mısın?";
  }
  return agentDongusu();
}

export function geciciAzureHatasi(hata: unknown): boolean {
  if (!(hata instanceof OpenAI.APIError)) return false;
  return hata.status === undefined || hata.status === 429 || hata.status >= 500;
}