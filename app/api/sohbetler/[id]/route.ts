import { sohbetVarMi, sonMesajlar } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || !sohbetVarMi(id)) {
    return Response.json({ hata: "Sohbet bulunamadı" }, { status: 404 });
  }

  return Response.json(sonMesajlar(id, 100));
}