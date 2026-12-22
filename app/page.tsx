export default function Sayfa() {
  const saat = new Date().toLocaleTimeString("tr-TR");

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Mini AI Hub</h1>
      <p>Sayfa şu saatte hazırlandı: {saat}</p>
    </main>
  );
}