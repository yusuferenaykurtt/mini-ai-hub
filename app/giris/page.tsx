"use client";

import { useState } from "react";

export default function GirisSayfasi() {
  const [kullaniciAdi, setKullaniciAdi] = useState("");
  const [parola, setParola] = useState("");
  const [hata, setHata] = useState("");

  async function girisYap(olay: React.FormEvent) {
    olay.preventDefault();
    setHata("");

    const yanit = await fetch("/api/giris", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kullaniciAdi, parola }),
    }).catch(() => null);

    if (yanit?.ok) {
      window.location.assign("/");
    } else if (yanit?.status === 401) {
      setHata("Kullanıcı adı veya parola yanlış");
    } else {
      setHata("Şu an giriş yapılamıyor");
    }
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Mini AI Hub</h1>

      <form onSubmit={girisYap} className="flex flex-col gap-3">
        <input
          value={kullaniciAdi}
          onChange={(e) => setKullaniciAdi(e.target.value)}
          placeholder="Kullanıcı adı"
          autoComplete="username"
          className="rounded border p-2"
        />
        <input
          type="password"
          value={parola}
          onChange={(e) => setParola(e.target.value)}
          placeholder="Parola"
          autoComplete="current-password"
          className="rounded border p-2"
        />
        <button className="rounded border p-2 font-bold">Giriş yap</button>
        {hata && <p className="text-red-500">{hata}</p>}
      </form>
    </main>
  );
}