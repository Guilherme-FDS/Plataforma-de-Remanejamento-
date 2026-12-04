import { notFound } from "next/navigation";
import { Cabecalho, Selo } from "@/components/ui";
import BotaoVoltar from "@/components/BotaoVoltar";
import { BotaoEncerrar } from "@/components/BotaoEncerrar";
import FormularioEdicao from "@/components/FormularioEdicao";
import { formatarData, formatarDataObj, previsaoFim, situacaoDe } from "@/lib/calculos";

export const metadata = { title: "Cadastro do caso" };
import { obterRemanejamento, obterListas, perfilAtual } from "@/lib/dados";

/**
 * Cadastro de um caso. Abre já em modo de edição para lançador/operador em
 * caso aberto; em qualquer outra situação (visualizador, caso encerrado ou
 * excluído) abre só para leitura — sem Salvar, Encerrar nem Excluir.
 * As server actions revalidam a permissão por conta própria.
 */
export default async function PaginaCaso({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const [remanj, listas, perfil] = await Promise.all([
    obterRemanejamento(id),
    obterListas(),
    perfilAtual(),
  ]);

  if (!remanj) notFound();

  const podeGerenciar = perfil?.papel === "lancador" || perfil?.papel === "operador";
  const situacao = situacaoDe(remanj);
  const encerrado = situacao === "encerrado";
  const somenteLeitura = !podeGerenciar || encerrado || remanj.excluido;
  const podeExcluir = !somenteLeitura && perfil?.papel === "operador";

  const motivoLeitura = remanj.excluido
    ? "Caso excluído — somente visualização."
    : encerrado
      ? "Caso encerrado — somente visualização."
      : !podeGerenciar
        ? "Seu perfil permite apenas visualizar."
        : null;

  const fim = previsaoFim(remanj);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Cabecalho
        titulo={remanj.nome}
        descricao={remanj.matricula ? `Matrícula ${remanj.matricula}` : "Sem matrícula"}
        acao={<BotaoVoltar padrao="/remanejamentos" />}
      />

      {/* Situação + Encerrar */}
      <section className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <Selo situacao={situacao} />
        <span className="text-sm text-slate-500">
          {encerrado && remanj.dataEncerramento
            ? `Encerrado em ${formatarData(remanj.dataEncerramento)}`
            : fim
              ? `Previsão de término: ${formatarDataObj(fim)}`
              : "Sem data de término prevista"}
        </span>
        {!somenteLeitura && (
          <div className="ml-auto">
            <BotaoEncerrar id={remanj.id} />
          </div>
        )}
      </section>

      {motivoLeitura && (
        <p className="mt-3 text-sm text-slate-500">{motivoLeitura}</p>
      )}

      <div className="mt-5">
        <FormularioEdicao
          remanj={remanj}
          listas={listas}
          somenteLeitura={somenteLeitura}
          podeExcluir={podeExcluir}
        />
      </div>
    </div>
  );
}
