import Database from "better-sqlite3";
import type { Mesaj } from "./llm";
import type { Parca } from "./parcala";
export const db = new Database("hub.db");


db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS sohbetler (
    id     INTEGER PRIMARY KEY,
    baslik TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS mesajlar (
    id        INTEGER PRIMARY KEY,
    sohbet_id INTEGER NOT NULL REFERENCES sohbetler(id),
    rol       TEXT NOT NULL,
    metin     TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS parcalar (
    id     INTEGER PRIMARY KEY,
    dosya  TEXT NOT NULL,
    baslik TEXT NOT NULL,
    metin  TEXT NOT NULL,
    vektor TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_mesajlar_sohbet ON mesajlar(sohbet_id);
`);

export function sohbetOlustur(baslik: string): number {
  const sonuc = db
    .prepare("INSERT INTO sohbetler (baslik) VALUES (?)")
    .run(baslik);
  return Number(sonuc.lastInsertRowid);
}

export function sohbetVarMi(id: number): boolean {
  return db.prepare("SELECT 1 FROM sohbetler WHERE id = ?").get(id) !== undefined;
}

export function mesajEkle(sohbetId: number, mesaj: Mesaj): void {
  db.prepare(
    "INSERT INTO mesajlar (sohbet_id, rol, metin) VALUES (?, ?, ?)",
  ).run(sohbetId, mesaj.rol, mesaj.metin);
}

export function sonMesajlar(sohbetId: number, adet: number): Mesaj[] {
  const satirlar = db
    .prepare(
      "SELECT rol, metin FROM mesajlar WHERE sohbet_id = ? ORDER BY id DESC LIMIT ?",
    )
    .all(sohbetId, adet) as Mesaj[];
  return satirlar.reverse();
}

export type Sohbet = { id: number; baslik: string };

export function sohbetleriGetir(): Sohbet[] {
  return db
    .prepare("SELECT id, baslik FROM sohbetler ORDER BY id DESC LIMIT 50")
    .all() as Sohbet[];
}

export function parcalariKaydet(
  dosya: string,
  parcalar: Parca[],
  vektorler: number[][],
): void {
  const ekle = db.prepare(
    "INSERT INTO parcalar (dosya, baslik, metin, vektor) VALUES (?, ?, ?, ?)",
  );

  db.transaction(() => {
    db.prepare("DELETE FROM parcalar WHERE dosya = ?").run(dosya);
    parcalar.forEach((p, i) => {
      ekle.run(dosya, p.baslik, p.metin, JSON.stringify(vektorler[i]));
    });
  })();
}

export type KayitliParca = Parca & { vektor: number[] };

export function parcalariGetir(): KayitliParca[] {
  const satirlar = db
    .prepare("SELECT baslik, metin, vektor FROM parcalar")
    .all() as (Parca & { vektor: string })[];
  return satirlar.map((s) => ({ ...s, vektor: JSON.parse(s.vektor) }));
}