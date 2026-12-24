import type OpenAI from "openai";
import { kalanIzin } from "./izin";

export const TOOL_KURALLARI = `TOOL KURALLARI:
- Kullanıcı KENDİ izin durumunu sorarsa BİLGİLER bölümüne bakma, kalan_izin tool'unu kullan.
- Tool sonucuna dayanan cevabın sonuna (Kaynak: İzin sistemi) yaz.
- Kullanıcı başka bir çalışanın izin bilgisini sorarsa bu bilgiyi veremeyeceğini söyle.`;

export const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "kalan_izin",
      description:
        "Giriş yapmış çalışanın toplam ve kalan yıllık izin gününü getirir.",
      parameters: { type: "object", properties: {} },
    },
  },
];

export function toolCalistir(ad: string, calisanId: number): string {
  if (ad === "kalan_izin") {
    return JSON.stringify(kalanIzin(calisanId) ?? { hata: "Çalışan bulunamadı" });
  }
  return JSON.stringify({ hata: `Bilinmeyen tool: ${ad}` });
}