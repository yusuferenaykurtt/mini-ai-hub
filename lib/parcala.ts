export type Parca = { baslik: string; metin: string };

export function parcala(dokuman: string): Parca[] {
  const bolumler = dokuman.split(/^## /m).slice(1);

  return bolumler.map((bolum) => {
    const [baslik, ...satirlar] = bolum.split("\n");
    return { baslik: baslik.trim(), metin: satirlar.join("\n").trim() };
  });
}