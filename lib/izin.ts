import { db } from "./db";

db.exec(`
  CREATE TABLE IF NOT EXISTS calisanlar (
    id              INTEGER PRIMARY KEY,
    ad              TEXT NOT NULL,
    toplam_izin     INTEGER NOT NULL,
    kullanilan_izin INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS izin_talepleri (
    id         INTEGER PRIMARY KEY,
    calisan_id INTEGER NOT NULL REFERENCES calisanlar(id),
    baslangic  TEXT NOT NULL,
    gun        INTEGER NOT NULL,
    durum      TEXT NOT NULL DEFAULT 'yönetici onayı bekliyor',
    UNIQUE (calisan_id, baslangic)
  );

  INSERT OR IGNORE INTO calisanlar (id, ad, toplam_izin, kullanilan_izin) VALUES
    (1, 'Yusuf', 14, 6),
    (2, 'Ayşe', 20, 12),
    (3, 'Deneme', 14, 0);
`);

export type IzinBilgisi = { ad: string; toplam: number; kalan: number };

export function kalanIzin(calisanId: number): IzinBilgisi | undefined {
  return db
    .prepare(`
      SELECT c.ad,
             c.toplam_izin AS toplam,
             c.toplam_izin - c.kullanilan_izin - COALESCE(SUM(t.gun), 0) AS kalan
      FROM calisanlar c
      LEFT JOIN izin_talepleri t ON t.calisan_id = c.id
      WHERE c.id = ?
      GROUP BY c.id
    `)
    .get(calisanId) as IzinBilgisi | undefined;
}

export function bugun(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
}

function isGunuSayisi(baslangic: string, bitis: string): number {
  const gun = new Date(baslangic);
  const son = new Date(bitis);
  let sayi = 0;

  while (gun < son) {
    gun.setUTCDate(gun.getUTCDate() + 1);
    const haftaSonu = gun.getUTCDay() === 0 || gun.getUTCDay() === 6;
    if (!haftaSonu) sayi++;
  }
  return sayi;
}

export function izinTalebiOlustur(
  calisanId: number,
  baslangic: string,
  gun: number,
) {
  const izin = kalanIzin(calisanId);
  if (!izin) return { hata: "Çalışan bulunamadı" };
  if (gun > izin.kalan) return { hata: `Sadece ${izin.kalan} gün izin kaldı` };
  if (isGunuSayisi(bugun(), baslangic) < 5) {
    return { hata: "İzin en az 5 iş günü önceden istenmeli" };
  }

  const sonuc = db
    .prepare(
      "INSERT OR IGNORE INTO izin_talepleri (calisan_id, baslangic, gun) VALUES (?, ?, ?)",
    )
    .run(calisanId, baslangic, gun);
  if (sonuc.changes === 0) return { hata: "Bu tarih için zaten talep var" };

  return {
    talepNo: Number(sonuc.lastInsertRowid),
    baslangic,
    gun,
    durum: "yönetici onayı bekliyor",
  };
}