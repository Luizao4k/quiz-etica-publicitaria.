
import { supabaseClient } from "../config/supabaseCliente";

import type {
  NovaParticipacao,
  ParticipacaoRepository,
} from "../../../application/repositories/ParticipacaoRepository";

/**
 * Implementa o registro de participações utilizando o Supabase.
 *
 * A comunicação é realizada por meio de uma Edge Function, evitando
 * inserções diretas nas tabelas pelo cliente da aplicação.
 *
 * Esta implementação conhece os detalhes da infraestrutura Supabase,
 * mantendo a camada de aplicação independente dessa tecnologia.
 */
export class SupabaseParticipacaoRepository
  implements ParticipacaoRepository
{
  /**
   * Registra uma participação no Supabase.
   *
   * Converte os dados da aplicação para o formato esperado pela
   * Edge Function e encaminha a solicitação ao servidor.
   *
   * @param participacao Dados da participação, incluindo respostas e duração.
   * @returns Promise resolvida quando o servidor confirmar o registro.
   * @throws Error quando ocorrer uma falha na comunicação ou no registro.
   */
  async registrar(participacao: NovaParticipacao): Promise<void> {
    const payload = {
      respostas: participacao.respostas.map((resposta) => ({
        questao_id: resposta.questaoId,
        alternativa_id: resposta.alternativaId,
      })),
      duracao_segundos: participacao.duracaoSegundos,
    };

    const { error } = await supabaseClient.functions.invoke(
      "registrar-participacao",
      {
        body: payload,
      },
    );

    if (error) {
      throw new Error(
        `Não foi possível registrar a participação: ${error.message}`,
      );
    }
  }
}
