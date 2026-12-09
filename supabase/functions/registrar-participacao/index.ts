
import { createClient } from "npm:@supabase/supabase-js@2";

import { calcularResultado } from "./calcularResultado.ts";
import { validarParticipacao } from "./validarParticipacao.ts";

const ORIGENS_PERMITIDAS = new Set([
  "http://localhost:5173",
  "https://quiz-etica-publicitaria.vercel.app",
]);

const CABECALHOS_CORS = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function responder(
  dados: Record<string, unknown>,
  status: number,
  origem?: string,
) {
  const headers = new Headers(CABECALHOS_CORS);

  if (origem) {
    headers.set("Access-Control-Allow-Origin", origem);
    headers.set("Vary", "Origin");
  }

  return new Response(JSON.stringify(dados), {
    status,
    headers,
  });
}

Deno.serve(async (req: Request) => {
  const origem = req.headers.get("Origin");

  if (origem && !ORIGENS_PERMITIDAS.has(origem)) {
    return responder(
      { erro: "Origem não autorizada." },
      403,
    );
  }

  if (req.method === "OPTIONS") {
    const headers = new Headers(CABECALHOS_CORS);

    if (origem) {
      headers.set("Access-Control-Allow-Origin", origem);
      headers.set("Vary", "Origin");
    }

    return new Response("ok", { headers });
  }

  if (req.method !== "POST") {
    return responder(
      { erro: "Método não permitido." },
      405,
      origem ?? undefined,
    );
  }

  if (
    !req.headers.get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return responder(
      { erro: "O conteúdo deve ser enviado em JSON." },
      415,
      origem ?? undefined,
    );
  }

  let dadosRecebidos: unknown;

  try {
    const texto = await req.text();

    if (new TextEncoder().encode(texto).length > 16_384) {
      return responder(
        { erro: "Requisição muito grande." },
        413,
        origem ?? undefined,
      );
    }

    dadosRecebidos = JSON.parse(texto);
  } catch {
    return responder(
      { erro: "O JSON enviado é inválido." },
      400,
      origem ?? undefined,
    );
  }

  let participacao;

  try {
    participacao = validarParticipacao(dadosRecebidos);
  } catch (error) {
    console.warn("Participação inválida:", error);

    return responder(
      { erro: "Dados da participação inválidos." },
      400,
      origem ?? undefined,
    );
  }

  let perfilResultado;

  try {
    perfilResultado = calcularResultado(
      participacao.respostas,
    );
  } catch (error) {
    console.error("Erro ao calcular resultado:", error);

    return responder(
      { erro: "Não foi possível processar o resultado." },
      500,
      origem ?? undefined,
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get(
    "SUPABASE_SERVICE_ROLE_KEY",
  );

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Variáveis de ambiente do Supabase ausentes.");

    return responder(
      { erro: "Serviço temporariamente indisponível." },
      500,
      origem ?? undefined,
    );
  }

  try {
    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    const { data, error } = await supabase.rpc(
      "registrar_participacao",
      {
        p_perfil_resultado: perfilResultado,
        p_duracao_segundos: participacao.duracao_segundos,
        p_versao_quiz: "1.0",
        p_respostas: participacao.respostas,
      },
    );

    if (error) {
      console.error("Erro ao registrar participação:", error);

      return responder(
        { erro: "Não foi possível registrar a participação." },
        500,
        origem ?? undefined,
      );
    }

    return responder(
      {
        sucesso: true,
        participacao_id: data,
      },
      201,
      origem ?? undefined,
    );
  } catch (error) {
    console.error("Erro inesperado na Edge Function:", error);

    return responder(
      { erro: "Serviço temporariamente indisponível." },
      500,
      origem ?? undefined,
    );
  }
});
