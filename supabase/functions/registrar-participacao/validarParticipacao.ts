
import {
  QUESTOES,
  QUANTIDADE_QUESTOES,
} from "./quiz.ts";

import type {
  RespostaRecebida,
} from "./calcularResultado.ts";

/**
 * Estrutura validada de uma participação.
 */
export interface ParticipacaoValidada {
  respostas: RespostaRecebida[];
  duracao_segundos: number;
}

/**
 * Verifica se um valor é um objeto simples.
 */
function ehObjeto(
  valor: unknown,
): valor is Record<string, unknown> {
  return (
    typeof valor === "object" &&
    valor !== null &&
    !Array.isArray(valor)
  );
}

/**
 * Valida os dados recebidos para registrar uma participação.
 *
 * Não confia nos dados enviados pelo navegador:
 * todas as questões e alternativas são verificadas
 * utilizando a referência mantida no servidor.
 *
 * @throws Error quando qualquer informação for inválida.
 */
export function validarParticipacao(
  dados: unknown,
): ParticipacaoValidada {
  if (!ehObjeto(dados)) {
    throw new Error("Dados da participação inválidos.");
  }

  const { respostas, duracao_segundos } = dados;

  if (!Array.isArray(respostas)) {
    throw new Error("As respostas devem ser uma lista.");
  }

  if (respostas.length !== QUANTIDADE_QUESTOES) {
    throw new Error(
      `A participação deve conter exatamente ${QUANTIDADE_QUESTOES} respostas.`,
    );
  }

  if (
    typeof duracao_segundos !== "number" ||
    !Number.isInteger(duracao_segundos) ||
    duracao_segundos < 0
  ) {
    throw new Error(
      "A duração deve ser um número inteiro não negativo.",
    );
  }

  const questoesRespondidas = new Set<string>();
  const respostasValidadas: RespostaRecebida[] = [];

  for (const resposta of respostas) {
    if (!ehObjeto(resposta)) {
      throw new Error("Uma das respostas possui formato inválido.");
    }

    const { questao_id, alternativa_id } = resposta;

    if (
      typeof questao_id !== "string" ||
      typeof alternativa_id !== "string"
    ) {
      throw new Error(
        "Os identificadores da questão e da alternativa devem ser textos.",
      );
    }

    if (!Object.prototype.hasOwnProperty.call(QUESTOES, questao_id)) {
      throw new Error(`Questão inválida: ${questao_id}`);
    }

    if (questoesRespondidas.has(questao_id)) {
      throw new Error(
        `Questão respondida mais de uma vez: ${questao_id}`,
      );
    }

    const alternativas =
      QUESTOES[questao_id as keyof typeof QUESTOES];

    if (
      !Object.prototype.hasOwnProperty.call(
        alternativas,
        alternativa_id,
      )
    ) {
      throw new Error(
        `Alternativa inválida para a questão ${questao_id}: ${alternativa_id}`,
      );
    }

    questoesRespondidas.add(questao_id);

    respostasValidadas.push({
      questao_id,
      alternativa_id,
    });
  }

  return {
    respostas: respostasValidadas,
    duracao_segundos,
  };
}
