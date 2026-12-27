import { sohbetOnunMu, sonMesajlar } from "@/lib/db";
import { aktifCalisan } from "@/lib/oturum";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const calisanId = await aktifCalisan();
  if (!calisanId) {
    return Response.json({ hata: "Giriş yapmalısın" }, { status: 401 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id) || !sohbetOnunMu(id, calisanId)) {
    return Response.json({ hata: "Sohbet bulunamadı" }, { status: 404 });
  }

  return Response.json(sonMesajlar(id, 100));
}