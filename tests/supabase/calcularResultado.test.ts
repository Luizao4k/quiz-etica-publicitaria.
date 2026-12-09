
import { describe, expect, it } from "vitest";

import {
  calcularResultado,
} from "../../supabase/functions/registrar-participacao/calcularResultado";

import {
  QUESTOES,
  type PerfilId,
} from "../../supabase/functions/registrar-participacao/quiz";

/**
 * Monta uma tentativa escolhendo, em cada questão,
 * a alternativa correspondente ao perfil informado.
 */
function criarRespostas(perfilDesejado: PerfilId) {
  return Object.entries(QUESTOES).map(
    ([questaoId, alternativas]) => {
      const alternativa = Object.entries(alternativas).find(
        ([, perfil]) => perfil === perfilDesejado,
      );

      if (!alternativa) {
        throw new Error(
          `Não existe alternativa para ${perfilDesejado} em ${questaoId}`,
        );
      }

      return {
        questao_id: questaoId,
        alternativa_id: alternativa[0],
      };
    },
  );
}

describe("calcularResultado", () => {
  it("deve calcular o perfil ARCO_E_FLECHA", () => {
    const respostas = criarRespostas("ARCO_E_FLECHA");

    expect(calcularResultado(respostas)).toBe("ARCO_E_FLECHA");
  });

  it("deve calcular o perfil ESPELHO", () => {
    const respostas = criarRespostas("ESPELHO");

    expect(calcularResultado(respostas)).toBe("ESPELHO");
  });

  it("deve calcular o perfil BALANCA", () => {
    const respostas = criarRespostas("BALANCA");

    expect(calcularResultado(respostas)).toBe("BALANCA");
  });

  it("deve calcular o perfil ESPADA", () => {
    const respostas = criarRespostas("ESPADA");

    expect(calcularResultado(respostas)).toBe("ESPADA");
  });

  it("não deve aceitar uma questão inexistente", () => {
    const respostas = criarRespostas("ARCO_E_FLECHA");

    respostas[0].questao_id = "questao-inexistente";

    expect(() => calcularResultado(respostas)).toThrow(
      "Questão inválida: questao-inexistente",
    );
  });

  it("não deve aceitar uma alternativa inexistente", () => {
    const respostas = criarRespostas("ARCO_E_FLECHA");

    respostas[0].alternativa_id = "alternativa-inexistente";

    expect(() => calcularResultado(respostas)).toThrow(
      "Alternativa inválida para a questão s1: alternativa-inexistente",
    );
  });

  it("não deve aceitar duas respostas para a mesma questão", () => {
    const respostas = criarRespostas("ARCO_E_FLECHA");

    respostas[1].questao_id = respostas[0].questao_id;

    expect(() => calcularResultado(respostas)).toThrow(
      "Questão respondida mais de uma vez",
    );
  });
});
