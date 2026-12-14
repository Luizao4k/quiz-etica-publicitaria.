-- Tabelas que guardam as participações anônimas do quiz.
--
-- Reconstruída a partir do esquema do projeto de produção. É idempotente
-- (IF NOT EXISTS), portanto não altera um banco que já tem as tabelas.
--
-- `participacoes`: uma linha por execução finalizada do quiz.
-- `respostas`: uma linha por situação respondida, ligada à participação.
--
-- Os dados são gravados somente pela função `registrar_participacao`
-- (ver a migration seguinte), chamada pela Edge Function com a service_role.

CREATE TABLE IF NOT EXISTS public.participacoes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  perfil_resultado text NOT NULL
    CHECK (perfil_resultado = ANY (ARRAY[
      'ARCO_E_FLECHA'::text,
      'ESPELHO'::text,
      'BALANCA'::text,
      'ESPADA'::text
    ])),
  duracao_segundos integer
    CHECK (duracao_segundos IS NULL OR duracao_segundos >= 0),
  versao_quiz text NOT NULL DEFAULT '1.0'::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT participacoes_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.respostas (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  participacao_id uuid NOT NULL,
  questao_id text NOT NULL,
  alternativa_id text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT respostas_pkey PRIMARY KEY (id),
  CONSTRAINT respostas_participacao_id_fkey
    FOREIGN KEY (participacao_id) REFERENCES public.participacoes(id)
);

-- Sem políticas, o RLS impede qualquer acesso pelas chaves anon e
-- authenticated. A service_role ignora o RLS.
ALTER TABLE public.participacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respostas ENABLE ROW LEVEL SECURITY;
