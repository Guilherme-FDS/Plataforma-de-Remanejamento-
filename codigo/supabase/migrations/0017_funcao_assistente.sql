-- ==========================================================================
-- Nova função de usuário: Assistente
--
-- Só acrescenta um valor ao enum `funcao_usuario`. Não mexe em dados,
-- permissões nem views: o que o usuário pode fazer vem do `papel`, não da
-- função.
--
-- Rode DEPOIS de 0016_parecer.sql. Pode rodar mais de uma vez sem erro.
-- ==========================================================================

alter type funcao_usuario add value if not exists 'assistente';
