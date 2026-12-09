
import { describe, expect, it } from "vitest";

import {
  QUESTOES,
} from "../../supabase/functions/registrar-participacao/quiz";

import {
  validarParticipacao,
} from "../../supabase/functions/registrar-participacao/validarParticipacao";

/**
 * Cria uma participação válida com 13 respostas.
 * Utiliza a primeira alternativa disponível de cada questão.
 */
function criarParticipacaoValida() {
  const respostas = Object.entries(QUESTOES).map(
    ([questaoId, alternativas]) => ({
      questao_id: questaoId,
      alternativa_id: Object.keys(alternativas)[0],
    }),
  );

  return {
    respostas,
    duracao_segundos: 120,
  };
}

describe("validarParticipacao", () => {
  it("deve aceitar uma participação válida", () => {
    const dados = criarParticipacaoValida();

    const resultado = validarParticipacao(dados);

    expect(resultado).toEqual(dados);
    expect(resultado.respostas).toHaveLength(13);
  });

  it("não deve aceitar dados que não sejam um objeto", () => {
    expect(() => validarParticipacao(null)).toThrow(
      "Dados da participação inválidos.",
    );
  });

  it("não deve aceitar respostas que não sejam uma lista", () => {
    expect(() =>
      validarParticipacao({
        respostas: "inválido",
        duracao_segundos: 120,
      }),
    ).toThrow("As respostas devem ser uma lista.");
  });

  it("não deve aceitar menos de 13 respostas", () => {
    const dados = criarParticipacaoValida();
    dados.respostas.pop();

    expect(() => validarParticipacao(dados)).toThrow(
      "A participação deve conter exatamente 13 respostas.",
    );
  });

  it("não deve aceitar mais de 13 respostas", () => {
    const dados = criarParticipacaoValida();
    dados.respostas.push({
      ...dados.respostas[0],
    });

    expect(() => validarParticipacao(dados)).toThrow(
      "A participação deve conter exatamente 13 respostas.",
    );
  });

  it("não deve aceitar duração negativa", () => {
    const dados = criarParticipacaoValida();
    dados.duracao_segundos = -1;

    expect(() => validarParticipacao(dados)).toThrow(
      "A duração deve ser um número inteiro não negativo.",
    );
  });

  it("não deve aceitar duração decimal", () => {
    const dados = criarParticipacaoValida();
    dados.duracao_segundos = 10.5;

    expect(() => validarParticipacao(dados)).toThrow(
      "A duração deve ser um número inteiro não negativo.",
    );
  });

  it("não deve aceitar duração que não seja um número", () => {
    const dados = {
      ...criarParticipacaoValida(),
      duracao_segundos: "120",
    };

    expect(() => validarParticipacao(dados)).toThrow(
      "A duração deve ser um número inteiro não negativo.",
    );
  });

  it("não deve aceitar questão inexistente", () => {
    const dados = criarParticipacaoValida();
    dados.respostas[0].questao_id = "questao-inexistente";

    expect(() => validarParticipacao(dados)).toThrow(
      "Questão inválida: questao-inexistente",
    );
  });

  it("não deve aceitar questão respondida mais de uma vez", () => {
    const dados = criarParticipacaoValida();
    dados.respostas[1].questao_id =
      dados.respostas[0].questao_id;

    expect(() => validarParticipacao(dados)).toThrow(
      "Questão respondida mais de uma vez: s1",
    );
  });

  it("não deve aceitar alternativa inexistente", () => {
    const dados = criarParticipacaoValida();
    dados.respostas[0].alternativa_id =
      "alternativa-inexistente";

    expect(() => validarParticipacao(dados)).toThrow(
      "Alternativa inválida para a questão s1: alternativa-inexistente",
    );
  });

  it("não deve aceitar alternativa pertencente a outra questão", () => {
    const dados = criarParticipacaoValida();

    dados.respostas[0].alternativa_id = "s2-a1";

    expect(() => validarParticipacao(dados)).toThrow(
      "Alternativa inválida para a questão s1: s2-a1",
    );
  });

  it("não deve aceitar resposta sem identificadores em texto", () => {
    const dados = criarParticipacaoValida();

    dados.respostas[0].alternativa_id = 123 as unknown as string;

    expect(() => validarParticipacao(dados)).toThrow(
      "Os identificadores da questão e da alternativa devem ser textos.",
    );
  });

  it("não deve aceitar uma resposta que não seja um objeto", () => {
    const dados = criarParticipacaoValida();

    dados.respostas[0] = null as unknown as typeof dados.respostas[0];

    expect(() => validarParticipacao(dados)).toThrow(
      "Uma das respostas possui formato inválido.",
    );
  });

  it("deve ignorar campos extras enviados pelo navegador", () => {
    const dados = {
      ...criarParticipacaoValida(),
      perfil_resultado: "ESPADA",
      nome: "Pessoa de teste",
    };

    const resultado = validarParticipacao(dados);

    expect(resultado).not.toHaveProperty("perfil_resultado");
    expect(resultado).not.toHaveProperty("nome");
  });
});
