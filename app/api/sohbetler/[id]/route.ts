import { sohbetOnunMu, sohbetSil, sonMesajlar } from "@/lib/db";
import { aktifCalisan } from "@/lib/oturum";

type Parametreler = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Parametreler) {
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

export async function DELETE(request: Request, { params }: Parametreler) {
  const calisanId = await aktifCalisan();
  if (!calisanId) {
    return Response.json({ hata: "Giriş yapmalısın" }, { status: 401 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id) || !sohbetOnunMu(id, calisanId)) {
    return Response.json({ hata: "Sohbet bulunamadı" }, { status: 404 });
  }

  sohbetSil(id);
  return new Response(null, { status: 204 });
}