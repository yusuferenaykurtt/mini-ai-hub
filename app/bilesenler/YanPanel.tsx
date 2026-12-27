export type Sohbet = { id: number; baslik: string };

type Props = {
  sohbetler: Sohbet[];
  seciliId: number | null;
  kilitli: boolean;
  acik: boolean;
  yeniSohbet: () => void;
  sohbetAc: (id: number) => void;
  sohbetSil: (sohbet: Sohbet) => void;
  cikisYap: () => void;
};

export default function YanPanel(props: Props) {
  return (
    <aside
      className={`${props.acik ? "flex" : "hidden"} w-full shrink-0 flex-col gap-3 border-r border-zinc-200 bg-zinc-50 p-4 md:flex md:w-64 dark:border-zinc-800 dark:bg-zinc-900`}
    >
      <button
        onClick={props.yeniSohbet}
        disabled={props.kilitli}
        className="rounded-lg bg-teal-700 px-3 py-2 font-medium text-white hover:bg-teal-800 disabled:opacity-50"
      >
        + Yeni sohbet
      </button>

      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {props.sohbetler.map((s) => (
          <div
            key={s.id}
            className={`flex items-center rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 ${
              s.id === props.seciliId ? "bg-zinc-200 font-medium dark:bg-zinc-800" : ""
            }`}
          >
            <button
              onClick={() => props.sohbetAc(s.id)}
              disabled={props.kilitli}
              className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm"
            >
              {s.baslik}
            </button>
            <button
              onClick={() => props.sohbetSil(s)}
              disabled={props.kilitli}
              aria-label={`${s.baslik} sohbetini sil`}
              title="Sohbeti sil"
              className="px-3 py-2 text-zinc-500 hover:text-red-600 dark:hover:text-red-400"
            >
              ✕
            </button>
          </div>
        ))}
        {props.sohbetler.length === 0 && (
          <p className="px-3 py-2 text-sm text-zinc-500">Henüz sohbet yok.</p>
        )}
      </nav>

      <button
        onClick={props.cikisYap}
        className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-200 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        Çıkış yap
      </button>
    </aside>
  );
}