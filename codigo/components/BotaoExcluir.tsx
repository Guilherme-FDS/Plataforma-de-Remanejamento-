"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { excluirRemanejamento } from "@/app/actions/remanejamentos";

/**
 * Exclusão com janela de confirmação — clique acidental não exclui nada.
 * Depois de excluir, volta para `destino` (o caso some das listas).
 */
export function BotaoExcluir({
  id,
  descricao,
  destino = "/remanejamentos",
}: {
  id: number;
  /** Ex.: "o caso de FULANO (início 04/12/2026)". */
  descricao: string;
  destino?: string;
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Esc fecha a janela (se não estiver no meio da exclusão).
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) setAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, pending]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErro(null);
          setAberto(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-600/40 transition hover:bg-rose-50"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        </svg>
        Excluir caso
      </button>

      {aberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => !pending && setAberto(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="excluir-titulo"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="excluir-titulo" className="text-lg font-semibold text-slate-900">
              Excluir este caso?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tem certeza que deseja excluir {descricao}? Ele sai das listas e
              indicadores, mas um operador pode restaurá-lo em “Ver excluídos”.
            </p>
            {erro && <p className="mt-3 text-sm text-rose-600">{erro}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                disabled={pending}
                onClick={() => setAberto(false)}
                className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await excluirRemanejamento(id);
                    if (!res.ok) {
                      setErro(res.erro ?? "Erro ao excluir.");
                      return;
                    }
                    router.push(destino);
                    router.refresh();
                  })
                }
                className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-800 disabled:opacity-50"
              >
                {pending ? "Excluindo…" : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
