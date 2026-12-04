"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { encerrarRemanejamento } from "@/app/actions/remanejamentos";

export function BotaoEncerrar({ id }: { id: number }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [data, setData] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-amber-700 ring-1 ring-inset ring-amber-600/40 hover:bg-amber-50"
      >
        Encerrar caso
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-slate-500">Encerrado em</span>
      <input
        type="date"
        value={data}
        onChange={(e) => setData(e.target.value)}
        className="h-8 rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-900"
      />
      <button
        type="button"
        disabled={pending || !data}
        onClick={() => {
          setErro(null);
          startTransition(async () => {
            const res = await encerrarRemanejamento(id, data);
            if (!res.ok) setErro(res.erro ?? "Erro ao encerrar.");
            else {
              setAberto(false);
              // Recarrega a tela: o caso passa a ser só leitura.
              router.refresh();
            }
          });
        }}
        className="rounded-md px-3 py-1.5 text-sm font-medium bg-slate-800 text-white transition hover:bg-slate-900 disabled:opacity-50"
      >
        {pending ? "Aguarde…" : "Confirmar"}
      </button>
      <button
        type="button"
        onClick={() => {
          setAberto(false);
          setErro(null);
        }}
        className="text-xs text-slate-500 hover:text-slate-700"
      >
        Cancelar
      </button>
      {erro && <span className="text-xs text-rose-600">{erro}</span>}
    </div>
  );
}
