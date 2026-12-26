import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

const CEREZ_ADI = "oturum";
const SEKIZ_SAAT = 8 * 60 * 60;

function gizliAnahtar(): Uint8Array {
  const anahtar = process.env.OTURUM_ANAHTARI;
  if (!anahtar || anahtar.length < 32) {
    throw new Error("OTURUM_ANAHTARI en az 32 karakter olmalı");
  }
  return new TextEncoder().encode(anahtar);
}

export async function oturumAc(calisanId: number): Promise<void> {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(calisanId))
    .setExpirationTime("8h")
    .sign(gizliAnahtar());

  (await cookies()).set(CEREZ_ADI, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SEKIZ_SAAT,
    path: "/",
  });
}

export async function oturumKapat(): Promise<void> {
  (await cookies()).delete(CEREZ_ADI);
}

export async function aktifCalisan(): Promise<number | null> {
  const token = (await cookies()).get(CEREZ_ADI)?.value;
  if (!token) return null;

  const anahtar = gizliAnahtar();
  try {
    const { payload } = await jwtVerify(token, anahtar, {
      algorithms: ["HS256"],
    });
    return Number(payload.sub);
  } catch {
    return null;
  }
}