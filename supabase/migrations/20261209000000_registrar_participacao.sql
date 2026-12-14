-- Função chamada pela Edge Function `registrar-participacao`.
--
-- Grava uma participação e suas 13 respostas na mesma transação e devolve
-- o id da participação. Não valida perfil, questões nem alternativas:
-- essa validação é feita pela Edge Function.
--
-- Atenção: as tabelas `participacoes` e `respostas` já existem no projeto
-- (criadas fora do repositório) e ainda não estão versionadas aqui.

CREATE OR REPLACE FUNCTION public.registrar_participacao(
    p_perfil_resultado TEXT,
    p_duracao_segundos INTEGER,
    p_versao_quiz TEXT,
    p_respostas JSONB
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
    v_participacao_id UUID;
BEGIN
    -- Verifica a quantidade de respostas.
    IF jsonb_typeof(p_respostas) <> 'array'
       OR jsonb_array_length(p_respostas) <> 13 THEN
        RAISE EXCEPTION 'A participação deve conter exatamente 13 respostas.';
    END IF;

    -- Cria a participação.
    INSERT INTO public.participacoes (
        perfil_resultado,
        duracao_segundos,
        versao_quiz
    )
    VALUES (
        p_perfil_resultado,
        p_duracao_segundos,
        p_versao_quiz
    )
    RETURNING id INTO v_participacao_id;

    -- Insere as 13 respostas vinculadas à participação.
    INSERT INTO public.respostas (
        participacao_id,
        questao_id,
        alternativa_id
    )
    SELECT
        v_participacao_id,
        resposta.questao_id,
        resposta.alternativa_id
    FROM jsonb_to_recordset(p_respostas) AS resposta(
        questao_id TEXT,
        alternativa_id TEXT
    );

    RETURN v_participacao_id;
END;
$$;

-- Permite execução somente pelo papel de serviço.
REVOKE ALL ON FUNCTION public.registrar_participacao(
    TEXT,
    INTEGER,
    TEXT,
    JSONB
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.registrar_participacao(
    TEXT,
    INTEGER,
    TEXT,
    JSONB
) TO service_role;
