import { readFileSync } from "node:fs";
import { parcalariKaydet } from "./db";
import { parcaVektorleri } from "./embedding";
import { parcala } from "./parcala";

const DOSYA = "sirket_rehberi.md";

export async function dokumaniIndeksle(): Promise<number> {
  const dokuman = readFileSync("veriler/sirket_rehberi.md", "utf-8");
  const parcalar = parcala(dokuman);
  const vektorler = await parcaVektorleri(parcalar);
  parcalariKaydet(DOSYA, parcalar, vektorler);
  return parcalar.length;
}