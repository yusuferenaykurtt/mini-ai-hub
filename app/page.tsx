"use client";

import { useEffect, useState } from "react";

type Mesaj = { rol: "kullanici" | "asistan"; metin: string };
type Sohbet = { id: number; baslik: string };

export default function Sayfa() {
  const [sohbetler, setSohbetler] = useState<Sohbet[]>([]);
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [sohbetId, setSohbetId] = useState<number | null>(null);
  const [soru, setSoru] = useState("");
  const [bekliyor, setBekliyor] = useState(false);

  useEffect(() => {
    async function listeyiYukle() {
      const yanit = await fetch("/api/sohbetler");
      if (yanit.status === 401) window.location.assign("/giris");
      else if (yanit.ok) setSohbetler(await yanit.json());
    }
    listeyiYukle().catch(console.error);
  }, [sohbetId]);

  async function cikisYap() {
    await fetch("/api/cikis", { method: "POST" });
    window.location.assign("/giris");
  }

  function yeniSohbet() {
    setSohbetId(null);
    setMesajlar([]);
  }

  async function sohbetAc(id: number) {
    const yanit = await fetch(`/api/sohbetler/${id}`);
    if (!yanit.ok) return;
    setMesajlar(await yanit.json());
    setSohbetId(id);
  }

  function ekle(mesaj: Mesaj) {
    setMesajlar((onceki) => [...onceki, mesaj]);
  }

  async function gonder(olay: React.FormEvent) {
    olay.preventDefault();
    if (!soru.trim() || bekliyor) return;

    const yeniMesajlar: Mesaj[] = [
      ...mesajlar,
      { rol: "kullanici", metin: soru },
    ];
    setMesajlar(yeniMesajlar);
    setSoru("");
    setBekliyor(true);

    try {
      const yanit = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sohbetId, soru }),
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

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col gap-2 border-r p-4">
        <button
          onClick={yeniSohbet}
          disabled={bekliyor}
          className="rounded border p-2 font-bold"
        >
          + Yeni sohbet
        </button>
        {sohbetler.map((s) => (
          <button
            key={s.id}
            onClick={() => sohbetAc(s.id)}
            disabled={bekliyor}
            className={`truncate rounded p-2 text-left ${s.id === sohbetId ? "border font-bold" : ""}`}
          >
            {s.baslik}
          </button>
        ))}
        <button onClick={cikisYap} className="mt-auto rounded border p-2">
          Çıkış yap
        </button>
      </aside>

      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
        <h1 className="text-2xl font-bold">Mini AI Hub</h1>

        {mesajlar.map((m, i) => (
          <p key={i} className="whitespace-pre-wrap rounded border p-3">
            <strong>{m.rol === "kullanici" ? "Sen" : "Asistan"}:</strong> {m.metin}
          </p>
        ))}
        {bekliyor && <p>Yazıyor...</p>}

        <form onSubmit={gonder} className="flex gap-2">
          <input
            value={soru}
            onChange={(e) => setSoru(e.target.value)}
            placeholder="Bir soru yaz"
            className="flex-1 rounded border p-2"
          />
          <button disabled={bekliyor} className="rounded border px-4">
            Gönder
          </button>
        </form>
      </main>
    </div>
  );
}