import { z } from "zod";
import { llmCevap } from "@/lib/llm";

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
    return Response.json(
      { hata: "Geçersiz istek" },
      { status: 400 },
    );
  }

  try {
    return Response.json(await llmCevap(istek.data.mesajlar));
  } catch (hata) {
    console.error("LLM hatası:", hata);
    return Response.json(
      { hata: "Şu an cevap veremiyorum" },
      { status: 502 },
    );
  }
}