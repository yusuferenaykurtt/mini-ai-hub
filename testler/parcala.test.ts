import assert from "node:assert/strict";
import { test } from "node:test";
import { parcala } from "../lib/parcala";

test("her ## başlığı ayrı bir parça olur", () => {
  const parcalar = parcala("# Rehber\n\n## İzin\n14 gün.\n\n## Masraf\n900 TL.");

  assert.deepEqual(parcalar, [
    { baslik: "İzin", metin: "14 gün." },
    { baslik: "Masraf", metin: "900 TL." },
  ]);
});

test("başlık yoksa parça da yoktur", () => {
  assert.deepEqual(parcala("Sadece düz yazı"), []);
});