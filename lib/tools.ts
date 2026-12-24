import type OpenAI from "openai";
import { z } from "zod";
import { bugun, izinTalebiOlustur, kalanIzin } from "./izin";

export function toolKurallari(): string {
  return `TOOL KURALLARI:
- Bugünün tarihi: ${bugun()}
- Kullanıcı KENDİ izin durumunu sorarsa BİLGİLER bölümüne bakma, kalan_izin tool'unu kullan.
- Kullanıcı izin almak isterse önce başlangıç tarihini ve gün sayısını tekrar edip "Onaylıyor musun?" diye sor. Kullanıcı onaylamadan izin_talebi_olustur tool'unu kullanma.
- Tool hata döndürürse nedenini kullanıcıya açıkla.
- Tool sonucuna dayanan cevabın sonuna (Kaynak: İzin sistemi) yaz.
- Kullanıcı başka bir çalışanın izin bilgisini sorarsa bu bilgiyi veremeyeceğini söyle.`;
}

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
  {
    type: "function",
    function: {
      name: "izin_talebi_olustur",
      description:
        "Giriş yapmış çalışan için izin talebi oluşturur. Sadece kullanıcı tarihi ve gün sayısını onayladıktan sonra kullan.",
      parameters: {
        type: "object",
        properties: {
          baslangic: {
            type: "string",
            description: "İznin ilk günü, YYYY-AA-GG biçiminde",
          },
          gun: { type: "integer", description: "Kaç iş günü izin istendiği" },
        },
        required: ["baslangic", "gun"],
      },
    },
  },
];

const TalepSemasi = z.object({
  baslangic: z.iso.date(),
  gun: z.number().int().min(1).max(30),
});

function jsonOku(metin: string): unknown {
  try {
    return JSON.parse(metin);
  } catch {
    return null;
  }
}

export function toolCalistir(
  ad: string,
  argumanlar: string,
  calisanId: number,
): string {
  if (ad === "kalan_izin") {
    return JSON.stringify(kalanIzin(calisanId) ?? { hata: "Çalışan bulunamadı" });
  }

  if (ad === "izin_talebi_olustur") {
    const talep = TalepSemasi.safeParse(jsonOku(argumanlar));
    if (!talep.success) {
      return JSON.stringify({ hata: "Tarih veya gün sayısı geçersiz" });
    }
    const { baslangic, gun } = talep.data;
    return JSON.stringify(izinTalebiOlustur(calisanId, baslangic, gun));
  }

  return JSON.stringify({ hata: `Bilinmeyen tool: ${ad}` });
}