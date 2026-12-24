import { db } from "./db";

db.exec(`
  CREATE TABLE IF NOT EXISTS calisanlar (
    id              INTEGER PRIMARY KEY,
    ad              TEXT NOT NULL,
    toplam_izin     INTEGER NOT NULL,
    kullanilan_izin INTEGER NOT NULL
  );

  INSERT OR IGNORE INTO calisanlar (id, ad, toplam_izin, kullanilan_izin) VALUES
    (1, 'Yusuf', 14, 6),
    (2, 'Ayşe', 20, 12);
`);

export type IzinBilgisi = { ad: string; toplam: number; kalan: number };

export function kalanIzin(calisanId: number): IzinBilgisi | undefined {
  return db
    .prepare(`
      SELECT ad,
             toplam_izin AS toplam,
             toplam_izin - kullanilan_izin AS kalan
      FROM calisanlar
      WHERE id = ?
    `)
    .get(calisanId) as IzinBilgisi | undefined;
}