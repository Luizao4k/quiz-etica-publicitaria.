
import type { NovaParticipacao } from "../repositories/ParticipacaoRepository";
import type { Tentativa } from "../../domain/entities/Tentativa";

/**
 * Prepara os dados de uma tentativa finalizada para o registro da participação.
 *
 * Transforma as respostas da entidade Tentativa no formato esperado pela
 * camada de aplicação, relacionando cada alternativa selecionada à sua
 * respectiva questão.
 *
 * Não realiza operações de persistência nem modifica a tentativa recebida.
 *
 * @param tentativa Tentativa do questionário.
 * @param duracaoSegundos Tempo total de execução, em segundos.
 * @returns Dados da participação preparados para registro.
 * @throws Error quando a tentativa não estiver finalizada, quando houver
 * respostas inconsistentes ou quando a duração for inválida.
 */
export function prepararParticipacao(
  tentativa: Tentativa,
  duracaoSegundos: number,
): NovaParticipacao {
  if (!tentativa.finalizada) {
    throw new Error(
      "Não é possível preparar uma participação de uma tentativa não finalizada.",
    );
  }

  if (
    !Number.isInteger(duracaoSegundos) ||
    duracaoSegundos < 0
  ) {
    throw new Error(
      "A duração da participação deve ser um número inteiro não negativo.",
    );
  }

  const situacoes = tentativa.quiz.situacoes;
  const opcoesSelecionadas = tentativa.opcoesSelecionadas();

  if (opcoesSelecionadas.length !== situacoes.length) {
    throw new Error(
      "A quantidade de respostas não corresponde à quantidade de situações do questionário.",
    );
  }

  // Relaciona cada alternativa à situação em que está cadastrada.
  const questaoPorAlternativa = new Map<string, string>();

  for (const situacao of situacoes) {
    for (const opcao of situacao.opcoes) {
      if (questaoPorAlternativa.has(opcao.id)) {
        throw new Error(
          `Identificador de alternativa duplicado: "${opcao.id}".`,
        );
      }

      questaoPorAlternativa.set(opcao.id, situacao.id);
    }
  }

  // Converte as opções selecionadas para o formato de registro.
  const respostas = opcoesSelecionadas.map((opcao) => {
    const questaoId = questaoPorAlternativa.get(opcao.id);

    if (!questaoId) {
      throw new Error(
        `Não foi possível identificar a questão da alternativa "${opcao.id}".`,
      );
    }

    return {
      questaoId,
      alternativaId: opcao.id,
    };
  });

  return {
    respostas,
    duracaoSegundos,
  };
}
