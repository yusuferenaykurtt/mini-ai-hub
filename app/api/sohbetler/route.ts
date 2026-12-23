import { connection } from "next/server";
import { sohbetleriGetir } from "@/lib/db";

export async function GET() {
  await connection();
  return Response.json(sohbetleriGetir());
}