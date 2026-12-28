import { parcalariGetir } from "./db";
import { soruVektoru } from "./embedding";
import { dokumaniIndeksle } from "./indeksle";
import type { Parca } from "./parcala";

export type BulunanParca = Parca & { skor: number };

function kosinusBenzerligi(a: number[], b: number[]): number {
  let carpim = 0;
  let uzunlukA = 0;
  let uzunlukB = 0;

  for (let i = 0; i < a.length; i++) {
    carpim += a[i] * b[i];
    uzunlukA += a[i] * a[i];
    uzunlukB += b[i] * b[i];
  }

  return carpim / (Math.sqrt(uzunlukA) * Math.sqrt(uzunlukB));
}

export async function ara(soru: string, k = 3): Promise<BulunanParca[]> {
  if (parcalariGetir().length === 0) {
    console.log("Veritabanı boş, doküman indeksleniyor");
    await dokumaniIndeksle();
  }

  const vektor = await soruVektoru(soru);

  return parcalariGetir()
    .map((p) => ({
      baslik: p.baslik,
      metin: p.metin,
      skor: kosinusBenzerligi(vektor, p.vektor),
    }))
    .sort((x, y) => y.skor - x.skor)
    .slice(0, k);
}