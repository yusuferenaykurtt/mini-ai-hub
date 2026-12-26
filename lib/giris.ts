import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import "./izin";

db.exec(`
  CREATE TABLE IF NOT EXISTS hesaplar (
    calisan_id    INTEGER PRIMARY KEY REFERENCES calisanlar(id),
    kullanici_adi TEXT NOT NULL UNIQUE,
    parola_hash   TEXT NOT NULL
  );
`);

function parolaHash(parola: string, tuz: string): string {
  return `${tuz}:${scryptSync(parola, tuz, 64).toString("hex")}`;
}

function parolaDogruMu(parola: string, kayitliHash: string): boolean {
  const [tuz] = kayitliHash.split(":");
  const denenen = Buffer.from(parolaHash(parola, tuz));
  return timingSafeEqual(denenen, Buffer.from(kayitliHash));
}

function demoHesaplariEkle(): void {
  const parola = process.env.DEMO_PAROLA;
  if (!parola) return;

  const ekle = db.prepare(
    "INSERT OR IGNORE INTO hesaplar (calisan_id, kullanici_adi, parola_hash) VALUES (?, ?, ?)",
  );
  for (const [id, ad] of [[1, "yusuf"], [2, "ayse"]] as const) {
    ekle.run(id, ad, parolaHash(parola, randomBytes(16).toString("hex")));
  }
}

export function girisKontrol(kullaniciAdi: string, parola: string): number | null {
  demoHesaplariEkle();

  const hesap = db
    .prepare("SELECT calisan_id, parola_hash FROM hesaplar WHERE kullanici_adi = ?")
    .get(kullaniciAdi) as { calisan_id: number; parola_hash: string } | undefined;

  if (!hesap || !parolaDogruMu(parola, hesap.parola_hash)) return null;
  return hesap.calisan_id;
}