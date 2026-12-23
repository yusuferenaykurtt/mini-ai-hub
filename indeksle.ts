import { readFileSync } from "node:fs";
import { parcalariKaydet } from "./lib/db";
import { parcaVektorleri } from "./lib/embedding";
import { parcala } from "./lib/parcala";

const DOSYA = "sirket_rehberi.md";

async function indeksle() {
  const dokuman = readFileSync(`veriler/${DOSYA}`, "utf-8");
  const parcalar = parcala(dokuman);
  const vektorler = await parcaVektorleri(parcalar);
  parcalariKaydet(DOSYA, parcalar, vektorler);

  console.log(`${parcalar.length} parça kaydedildi`);
  console.log(`Bir vektörün boyutu: ${vektorler[0].length}`);
  console.log("İlk 3 sayı:", vektorler[0].slice(0, 3));
}

indeksle();