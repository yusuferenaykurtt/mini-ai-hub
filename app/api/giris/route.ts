import { z } from "zod";
import { girisKontrol } from "@/lib/giris";
import { oturumAc } from "@/lib/oturum";

const GirisSemasi = z.object({
  kullaniciAdi: z.string().trim().min(1).max(50),
  parola: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const giris = GirisSemasi.safeParse(await request.json().catch(() => null));
  const calisanId = giris.success
    ? girisKontrol(giris.data.kullaniciAdi, giris.data.parola)
    : null;

  if (!calisanId) {
    return Response.json(
      { hata: "Kullanıcı adı veya parola yanlış" },
      { status: 401 },
    );
  }

  await oturumAc(calisanId);
  return Response.json({ tamam: true });
}