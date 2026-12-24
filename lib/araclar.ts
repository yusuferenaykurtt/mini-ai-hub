import type OpenAI from "openai";
import { kalanIzin } from "./izin";

export const ARACLAR: OpenAI.Chat.Completions.ChatCompletionTool[] = [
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

export function araciCalistir(ad: string, calisanId: number): string {
  if (ad === "kalan_izin") {
    return JSON.stringify(kalanIzin(calisanId) ?? { hata: "Çalışan bulunamadı" });
  }
  return JSON.stringify({ hata: `Bilinmeyen araç: ${ad}` });
}