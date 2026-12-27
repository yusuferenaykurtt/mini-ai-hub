import { sohbetleriGetir } from "@/lib/db";
import { aktifCalisan } from "@/lib/oturum";

export async function GET() {
  const calisanId = await aktifCalisan();
  if (!calisanId) {
    return Response.json({ hata: "Giriş yapmalısın" }, { status: 401 });
  }
  return Response.json(sohbetleriGetir(calisanId));
}