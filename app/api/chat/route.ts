import { z } from "zod";
import { llmAkis } from "@/lib/llm";

const MesajSemasi = z.object({
  rol: z.enum(["kullanici", "asistan"]),
  metin: z.string().trim().min(1).max(10000),
});

const IstekSemasi = z.object({
  mesajlar: z.array(MesajSemasi).min(1).max(21),
});

export async function POST(request: Request) {
  const govde = await request.json().catch(() => null);
  const istek = IstekSemasi.safeParse(govde);

  if (!istek.success) {
    return Response.json({ hata: "Geçersiz istek" }, { status: 400 });
  }

  try {
    const akis = await llmAkis(istek.data.mesajlar);
    const kodlayici = new TextEncoder();

    const cevapAkisi = new ReadableStream({
      async start(kontrol) {
        try {
          for await (const parca of akis) {
            if (parca.text) kontrol.enqueue(kodlayici.encode(parca.text));
          }
          kontrol.close();
        } catch (hata) {
          console.error("Akış yarıda kesildi:", hata);
          kontrol.error(hata);
        }
      },
    });

    return new Response(cevapAkisi, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (hata) {
    console.error("LLM hatası:", hata);
    return Response.json({ hata: "Şu an cevap veremiyorum" }, { status: 502 });
  }
}