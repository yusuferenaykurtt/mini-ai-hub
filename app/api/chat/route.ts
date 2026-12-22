import { z } from "zod";
import { llmCevap } from "@/lib/llm";

const IstekSemasi = z.object({
  soru: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  const govde = await request.json().catch(() => null);
  const istek = IstekSemasi.safeParse(govde);

  if (!istek.success) {
    return Response.json(
      { hata: "Soru 1-2000 karakter olmalı" },
      { status: 400 },
    );
  }

  try {
    return Response.json(await llmCevap(istek.data.soru));
  } catch (hata) {
    console.error("LLM hatası:", hata);
    return Response.json(
      { hata: "Şu an cevap veremiyorum" },
      { status: 502 },
    );
  }
}