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
    <main className="flex min-h-dvh items-center justify-center bg-zinc-50 p-4 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <form
        onSubmit={girisYap}
        className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div>
          <h1 className="text-2xl font-semibold">Mini AI Hub</h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Devam etmek için giriş yap.
          </p>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          Kullanıcı adı
          <input
            value={kullaniciAdi}
            onChange={(e) => setKullaniciAdi(e.target.value)}
            autoComplete="username"
            className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 dark:border-zinc-700"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Parola
          <input
            type="password"
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            autoComplete="current-password"
            className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 dark:border-zinc-700"
          />
        </label>

        <button className="rounded-lg bg-teal-700 py-2.5 font-medium text-white hover:bg-teal-800">
          Giriş yap
        </button>
        {hata && <p className="text-red-600 dark:text-red-400">{hata}</p>}
      </form>
    </main>
  );
}