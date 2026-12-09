
import { beforeEach, describe, expect, it, vi } from "vitest";

import { prepararParticipacao } from "../../src/application/services/prepararParticipacao";
import { Tentativa } from "../../src/domain/entities/Tentativa";
import { QuizRepositoryJson } from "../../src/infrastructure/repositories/QuizRepositoryJson";

describe("prepararParticipacao", () => {
  const repositorio = new QuizRepositoryJson();

  let tentativaFinalizada: Tentativa;

  /**
   * Finaliza uma tentativa respondendo à primeira opção de cada situação.
   *
   * @param tentativa Tentativa que será respondida.
   * @returns Tentativa finalizada.
   */
  function finalizarTentativa(tentativa: Tentativa): Tentativa {
    let atual = tentativa;

    for (const situacao of atual.quiz.situacoes) {
      const opcao = atual.situacaoAtual.opcoes[0];

      atual = atual.responder(opcao.id).avancar();
    }

    return atual;
  }

  beforeEach(() => {
    const quiz = repositorio.obterQuiz();

    tentativaFinalizada = finalizarTentativa(
      Tentativa.iniciar(quiz),
    );
  });

  describe("preparação dos dados", () => {
    it("deve preparar uma participação com as treze respostas", () => {
      const participacao = prepararParticipacao(
        tentativaFinalizada,
        180,
      );

      expect(participacao.respostas).toHaveLength(13);
      expect(participacao.duracaoSegundos).toBe(180);
    });

    it("deve associar cada alternativa à sua respectiva questão", () => {
      const participacao = prepararParticipacao(
        tentativaFinalizada,
        180,
      );

      const respostasEsperadas = tentativaFinalizada.quiz.situacoes.map(
        (situacao) => ({
          questaoId: situacao.id,
          alternativaId: situacao.opcoes[0].id,
        }),
      );

      expect(participacao.respostas).toEqual(respostasEsperadas);
    });

    it("deve preservar a ordem das situações da tentativa", () => {
      const participacao = prepararParticipacao(
        tentativaFinalizada,
        180,
      );

      const idsQuestoes = participacao.respostas.map(
        (resposta) => resposta.questaoId,
      );

      const idsEsperados = tentativaFinalizada.quiz.situacoes.map(
        (situacao) => situacao.id,
      );

      expect(idsQuestoes).toEqual(idsEsperados);
    });

    it("deve aceitar uma duração igual a zero", () => {
      const participacao = prepararParticipacao(
        tentativaFinalizada,
        0,
      );

      expect(participacao.duracaoSegundos).toBe(0);
    });

    it("não deve modificar a tentativa original", () => {
      const respostasOriginais =
        tentativaFinalizada.opcoesSelecionadas().map((opcao) => opcao.id);

      prepararParticipacao(tentativaFinalizada, 180);

      const respostasDepois =
        tentativaFinalizada.opcoesSelecionadas().map((opcao) => opcao.id);

      expect(respostasDepois).toEqual(respostasOriginais);
      expect(tentativaFinalizada.finalizada).toBe(true);
    });
  });

  describe("validação da tentativa", () => {
    it("não deve preparar uma tentativa que ainda não foi finalizada", () => {
      const tentativa = Tentativa.iniciar(repositorio.obterQuiz());

      expect(() =>
        prepararParticipacao(tentativa, 180),
      ).toThrow(
        "Não é possível preparar uma participação de uma tentativa não finalizada.",
      );
    });

    it("não deve aceitar duração negativa", () => {
      expect(() =>
        prepararParticipacao(tentativaFinalizada, -1),
      ).toThrow(
        "A duração da participação deve ser um número inteiro não negativo.",
      );
    });

    it("não deve aceitar duração decimal", () => {
      expect(() =>
        prepararParticipacao(tentativaFinalizada, 10.5),
      ).toThrow(
        "A duração da participação deve ser um número inteiro não negativo.",
      );
    });

    it("não deve aceitar duração que não seja um número", () => {
      expect(() =>
        prepararParticipacao(tentativaFinalizada, Number.NaN),
      ).toThrow(
        "A duração da participação deve ser um número inteiro não negativo.",
      );
    });

    it("não deve aceitar uma quantidade de respostas diferente da quantidade de situações", () => {
      vi.spyOn(
        tentativaFinalizada,
        "opcoesSelecionadas",
      ).mockReturnValue([]);

      expect(() =>
        prepararParticipacao(tentativaFinalizada, 180),
      ).toThrow(
        "A quantidade de respostas não corresponde à quantidade de situações do questionário.",
      );
    });

    it("não deve aceitar identificadores de alternativas duplicados", () => {
      const quiz = repositorio.obterQuiz();

      const situacoes = quiz.situacoes.map((situacao, indice) => ({
        ...situacao,
        opcoes:
          indice === 1
            ? [
                {
                  ...situacao.opcoes[0],
                  id: quiz.situacoes[0].opcoes[0].id,
                },
                ...situacao.opcoes.slice(1),
              ]
            : situacao.opcoes,
      }));

      const quizComAlternativasDuplicadas = {
        ...quiz,
        situacoes,
      };

      const tentativa = finalizarTentativa(
        Tentativa.iniciar(quizComAlternativasDuplicadas),
      );

      expect(() =>
        prepararParticipacao(tentativa, 180),
      ).toThrow(/identificador de alternativa duplicado/i);
    });

    it("não deve aceitar uma alternativa sem questão correspondente", () => {
      const opcaoInexistente = {
        ...tentativaFinalizada.opcoesSelecionadas()[0],
        id: "alternativa-inexistente",
      };

      vi.spyOn(
        tentativaFinalizada,
        "opcoesSelecionadas",
      ).mockReturnValue([
        opcaoInexistente,
        ...tentativaFinalizada.opcoesSelecionadas().slice(1),
      ]);

      expect(() =>
        prepararParticipacao(tentativaFinalizada, 180),
      ).toThrow(
        'Não foi possível identificar a questão da alternativa "alternativa-inexistente".',
      );
    });
  });
});
