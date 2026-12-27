import Markdown from "react-markdown";

export type Mesaj = { rol: "kullanici" | "asistan"; metin: string };

export default function MesajKutusu({ mesaj }: { mesaj: Mesaj }) {
  if (mesaj.rol === "kullanici") {
    return (
      <div className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-teal-700 px-4 py-2.5 text-white">
        {mesaj.metin}
      </div>
    );
  }

  return (
    <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-zinc-100 px-4 py-2.5 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown>{mesaj.metin}</Markdown>
    </div>
  );
}