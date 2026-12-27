import { z } from "zod";
import { ara } from "@/lib/ara";
import { mesajEkle, sohbetOlustur, sohbetOnunMu, sonMesajlar } from "@/lib/db";
import { llmAkis } from "@/lib/llm";
import { aktifCalisan } from "@/lib/oturum";
import { soruyuTamamla } from "@/lib/soruyuTamamla";

const IstekSemasi = z.object({
  sohbetId: z.number().int().positive().nullable(),
  soru: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  const calisanId = await aktifCalisan();
  if (!calisanId) {
    return Response.json({ hata: "Giriş yapmalısın" }, { status: 401 });
  }

  const govde = await request.json().catch(() => null);
  const istek = IstekSemasi.safeParse(govde);

  if (!istek.success) {
    return Response.json(
      { hata: "Soru 1-2000 karakter olmalı" },
      { status: 400 },
    );
  }

  const { soru } = istek.data;
  if (istek.data.sohbetId && !sohbetOnunMu(istek.data.sohbetId, calisanId)) {
    return Response.json({ hata: "Sohbet bulunamadı" }, { status: 404 });
  }

  const sohbetId = istek.data.sohbetId ?? sohbetOlustur(soru.slice(0, 50), calisanId);
  const headers = { "X-Sohbet-Id": String(sohbetId) };
  mesajEkle(sohbetId, { rol: "kullanici", metin: soru });

  try {
    const mesajlar = sonMesajlar(sohbetId, 21);
    const aramaSorusu = await soruyuTamamla(mesajlar);
    const parcalar = await ara(aramaSorusu);

    console.log("Aranan soru:", aramaSorusu);
    console.log(
      "Bulunan parçalar:",
      parcalar.map((p) => `${p.baslik} ${p.skor.toFixed(3)}`),
    );

    const akis = await llmAkis(mesajlar, parcalar, calisanId);
    const kodlayici = new TextEncoder();

    const cevapAkisi = new ReadableStream({
      async start(kontrol) {
        let cevap = "";
        try {
          for await (const parca of akis) {
            cevap += parca;
            kontrol.enqueue(kodlayici.encode(parca));
          }
          if (cevap) mesajEkle(sohbetId, { rol: "asistan", metin: cevap });
          kontrol.close();
        } catch (hata) {
          console.error("Akış yarıda kesildi:", hata);
          kontrol.error(hata);
        }
      },
    });

    return new Response(cevapAkisi, {
      headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (hata) {
    console.error("LLM hatası:", hata);
    return Response.json(
      { hata: "Şu an cevap veremiyorum" },
      { status: 502, headers },
    );
  }
}