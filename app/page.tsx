"use client";

import { useEffect, useRef, useState } from "react";
import MesajKutusu, { type Mesaj } from "./bilesenler/MesajKutusu";
import YanPanel, { type Sohbet } from "./bilesenler/YanPanel";
import Image from "next/image";

const ORNEK_SORULAR = [
  "Kaç gün iznim kaldı?",
  "Haftada kaç gün evden çalışabilirim?",
  "Laptopum bozuldu, ne yapmalıyım?",
];

export default function Sayfa() {
  const [sohbetler, setSohbetler] = useState<Sohbet[]>([]);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [sohbetId, setSohbetId] = useState<number | null>(null);
  const [soru, setSoru] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [panelAcik, setPanelAcik] = useState(false);
  const sonNokta = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function listeyiYukle() {
      const yanit = await fetch("/api/sohbetler");
      if (yanit.status === 401) window.location.assign("/giris");
      else if (yanit.ok) setSohbetler(await yanit.json());
    }
    listeyiYukle().catch(console.error);
  }, [sohbetId]);

  useEffect(() => {
    sonNokta.current?.scrollIntoView({ block: "end" });
  }, [mesajlar]);

  async function cikisYap() {
    await fetch("/api/cikis", { method: "POST" });
    window.location.assign("/giris");
  }

  function yeniSohbet() {
    setSohbetId(null);
    setMesajlar([]);
    setPanelAcik(false);
  }

  async function sohbetAc(id: number) {
    const yanit = await fetch(`/api/sohbetler/${id}`);
    if (!yanit.ok) return;
    setMesajlar(await yanit.json());
    setSohbetId(id);
    setPanelAcik(false);
  }

  async function sohbetSil(sohbet: Sohbet) {
    if (!window.confirm(`"${sohbet.baslik}" silinsin mi? Geri alınamaz.`)) return;

    const yanit = await fetch(`/api/sohbetler/${sohbet.id}`, { method: "DELETE" });
    if (!yanit.ok) {
      window.alert("Sohbet silinemedi");
      return;
    }
    setSohbetler((onceki) => onceki.filter((s) => s.id !== sohbet.id));
    if (sohbet.id === sohbetId) yeniSohbet();
  }

  function ekle(mesaj: Mesaj) {
    setMesajlar((onceki) => [...onceki, mesaj]);
  }

  async function gonder(metin: string) {
    if (!metin.trim() || bekliyor) return;

    const yeniMesajlar: Mesaj[] = [
      ...mesajlar,
      { rol: "kullanici", metin },
    ];
    setMesajlar(yeniMesajlar);
    setSoru("");
    setBekliyor(true);

    try {
      const yanit = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sohbetId, soru: metin }),
      });

      const gelenId = yanit.headers.get("X-Sohbet-Id");
      if (gelenId) setSohbetId(Number(gelenId));

      if (!yanit.ok || !yanit.body) {
        const veri = await yanit.json();
        ekle({ rol: "asistan", metin: veri.hata });
        return;
      }

      const okuyucu = yanit.body.getReader();
      const cozucu = new TextDecoder();
      let cevap = "";

      while (true) {
        const { done, value } = await okuyucu.read();
        if (done) break;
        cevap += cozucu.decode(value, { stream: true });
        setMesajlar([...yeniMesajlar, { rol: "asistan", metin: cevap }]);
      }

      if (!cevap) {
        ekle({ rol: "asistan", metin: "Cevap üretemedim, tekrar dener misin?" });
      }
    } catch {
      ekle({ rol: "asistan", metin: "Bağlantı koptu, tekrar dener misin?" });
    } finally {
      setBekliyor(false);
    }
  }

  const cevapBekleniyor = bekliyor && mesajlar.at(-1)?.rol === "kullanici";

  return (
    <div className="flex h-dvh bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <YanPanel
        sohbetler={sohbetler}
        seciliId={sohbetId}
        kilitli={bekliyor}
        acik={panelAcik}
        yeniSohbet={yeniSohbet}
        sohbetAc={sohbetAc}
        sohbetSil={sohbetSil}
        cikisYap={cikisYap}
      />

      <main className={`${panelAcik ? "hidden" : "flex"} min-w-0 flex-1 flex-col md:flex`}>
        <header className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <button
            onClick={() => setPanelAcik(true)}
            className="rounded-lg border border-zinc-300 px-3 py-1 text-sm md:hidden dark:border-zinc-700"
          >
            Sohbetler
          </button>
                    <Image src="/logo.png" alt="" width={36} height={36} unoptimized />
          <h1 className="text-lg font-semibold">Mini AI Hub</h1>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
            {mesajlar.length === 0 && (
              <div className="mt-16 flex flex-col items-start gap-3">
                <h2 className="text-2xl font-semibold">Ne öğrenmek istersin?</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  Şirket kurallarını sorabilir, izin durumunu öğrenebilir veya
                  izin talebi oluşturabilirsin.
                </p>
                {ORNEK_SORULAR.map((ornek) => (
                  <button
                    key={ornek}
                    onClick={() => gonder(ornek)}
                    className="rounded-lg border border-zinc-300 px-4 py-2 text-left hover:border-teal-600 dark:border-zinc-700"
                  >
                    {ornek}
                  </button>
                ))}
              </div>
            )}

            {mesajlar.map((m, i) => (
              <MesajKutusu key={i} mesaj={m} />
            ))}
            {cevapBekleniyor && <p className="text-zinc-500">Yazıyor...</p>}
            <div ref={sonNokta} />
          </div>
        </div>

        <form
          onSubmit={(olay) => {
            olay.preventDefault();
            gonder(soru);
          }}
          className="mx-auto flex w-full max-w-3xl gap-2 p-4"
        >
          <input
            value={soru}
            onChange={(e) => setSoru(e.target.value)}
            placeholder="Bir soru yaz"
            aria-label="Sorun"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-transparent px-4 py-2.5 focus:outline-2 focus:outline-teal-600 dark:border-zinc-700"
          />
          <button
            disabled={bekliyor}
            className="rounded-lg bg-teal-700 px-5 font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            Gönder
          </button>
        </form>
      </main>
    </div>
  );
}