-- ==========================================================================
-- Parecer: local para onde o colaborador foi remanejado
--
-- Texto livre, opcional (casos antigos/planilha não têm). Pedido do uso:
-- hoje o sistema sabe quem, por quê e até quando, mas não PARA ONDE.
--
-- A view usa `r.*`, cuja lista de colunas é congelada na criação (ver 0010):
-- sem recriá-la, a coluna nova não aparece no app. DROP + CREATE porque a
-- coluna entra no meio da lista.
--
-- Rode DEPOIS de 0015_observabilidade.sql.
--
-- Tudo numa transação: se qualquer passo falhar (ex.: algum objeto criado
-- fora das migrations depender da view), nada é aplicado e o banco fica
-- exatamente como estava.
-- ==========================================================================

begin;

alter table remanejamentos add column if not exists parecer text;

comment on column remanejamentos.parecer is
  'Parecer: local/setor/função para onde o colaborador foi remanejado.';

drop view if exists vw_remanejamentos;

-- security_invoker obrigatório: sem ele a view ignora RLS (ver 0010).
create view vw_remanejamentos with (security_invoker = true) as
select
  r.*,
  c.matricula,
  c.nome                         as colaborador,
  s.nome                         as setor,
  t.nome                         as turno,
  sup.nome                       as supervisor,
  seg.nome                       as segmento,
  reg.nome                       as regiao,
  prof.nome                      as profissional,
  situacao_remanejamento(
    r.duracao_tipo, r.data_prevista_fim, r.data_encerramento
  )                              as situacao,
  r.data_prevista_fim - current_date as dias_ate_fim
from remanejamentos r
join colaboradores      c    on c.id   = r.colaborador_id
join setores            s    on s.id   = r.setor_id
join turnos             t    on t.id   = r.turno_id
left join supervisores  sup  on sup.id = r.supervisor_id
left join segmentos     seg  on seg.id = r.segmento_id
left join regioes_corporais reg on reg.id = seg.regiao_id
left join profissionais prof on prof.id = r.profissional_id;

commit;

notify pgrst, 'reload schema';
