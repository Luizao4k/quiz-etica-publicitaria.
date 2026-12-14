-- Reforça a integridade da tabela `respostas`.
--
-- 1. UNIQUE (participacao_id, questao_id): uma participação não pode ter
--    duas respostas para a mesma questão.
-- 2. A chave estrangeira passa a ter ON DELETE CASCADE: apagar uma
--    participação apaga também as respostas dela.
--
-- Antes de aplicar em um banco com dados, confirme que não há respostas
-- repetidas (consulta em docs/10-coleta-de-dados.md). Os dados de teste
-- devem ser apagados à parte, manualmente: esta migration não apaga dados.

ALTER TABLE public.respostas
  DROP CONSTRAINT IF EXISTS respostas_participacao_questao_key;

ALTER TABLE public.respostas
  ADD CONSTRAINT respostas_participacao_questao_key
  UNIQUE (participacao_id, questao_id);

ALTER TABLE public.respostas
  DROP CONSTRAINT IF EXISTS respostas_participacao_id_fkey;

ALTER TABLE public.respostas
  ADD CONSTRAINT respostas_participacao_id_fkey
  FOREIGN KEY (participacao_id)
  REFERENCES public.participacoes(id)
  ON DELETE CASCADE;
