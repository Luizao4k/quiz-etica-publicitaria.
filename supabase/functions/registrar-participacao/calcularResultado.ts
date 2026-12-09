
import {
  QUESTOES,
  type PerfilId,
} from "./quiz.ts";

/**
 * Representa uma resposta recebida pelo servidor.
 */
export interface RespostaRecebida {
  questao_id: string;
  alternativa_id: string;
}

/**
 * Questões cujas alternativas possuem pontuação diferenciada
 * para determinados perfis.
 */
const PERFIS_PONDERADOS: Record<string, Set<PerfilId>> = {
  s6: new Set(["ESPELHO", "ESPADA"]),
  s8: new Set(["ESPELHO", "ESPADA"]),
  s13: new Set(["ESPELHO", "ESPADA"]),
  s1: new Set(["ARCO_E_FLECHA"]),
  s3: new Set(["ARCO_E_FLECHA"]),
};

/**
 * Regras oficiais de desempate.
 *
 * A chave representa os perfis empatados em ordem alfabética.
 */
const REGRAS_DESEMPATE: Record<string, PerfilId> = {
  "ARCO_E_FLECHA|ESPELHO": "ARCO_E_FLECHA",
  "ARCO_E_FLECHA|BALANCA": "BALANCA",
  "ARCO_E_FLECHA|ESPADA": "ARCO_E_FLECHA",
  "BALANCA|ESPELHO": "ESPELHO",
  "ESPADA|ESPELHO": "BALANCA",

  "ARCO_E_FLECHA|BALANCA|ESPELHO": "BALANCA",
  "ARCO_E_FLECHA|ESPADA|ESPELHO": "BALANCA",
  "ARCO_E_FLECHA|BALANCA|ESPADA": "BALANCA",
  "BALANCA|ESPADA|ESPELHO": "ESPADA",

  "ARCO_E_FLECHA|BALANCA|ESPADA|ESPELHO": "BALANCA",
};

/**
 * Calcula o perfil resultante a partir das respostas recebidas.
 *
 * As respostas devem ter sido validadas previamente.
 * O cálculo utiliza exclusivamente os dados oficiais do servidor.
 *
 * @throws Error quando uma questão ou alternativa não for reconhecida,
 * ou quando houver mais de uma resposta para a mesma questão.
 */
export function calcularResultado(
  respostas: RespostaRecebida[],
): PerfilId {
  const pontuacao: Record<PerfilId, number> = {
    ARCO_E_FLECHA: 0,
    ESPELHO: 0,
    BALANCA: 0,
    ESPADA: 0,
  };

  const questoesRespondidas = new Set<string>();

  for (const resposta of respostas) {
    const { questao_id, alternativa_id } = resposta;

    if (!(questao_id in QUESTOES)) {
      throw new Error(`Questão inválida: ${questao_id}`);
    }

    if (questoesRespondidas.has(questao_id)) {
      throw new Error(`Questão respondida mais de uma vez: ${questao_id}`);
    }

    questoesRespondidas.add(questao_id);

    const alternativas =
      QUESTOES[questao_id as keyof typeof QUESTOES];

    const perfil = alternativas[
      alternativa_id as keyof typeof alternativas
    ] as PerfilId | undefined;

    if (!perfil) {
      throw new Error(
        `Alternativa inválida para a questão ${questao_id}: ${alternativa_id}`,
      );
    }

    const perfisComPontuacaoDobrada =
      PERFIS_PONDERADOS[questao_id];

    const pontos =
      perfisComPontuacaoDobrada?.has(perfil) ? 2 : 1;

    pontuacao[perfil] += pontos;
  }

  const maiorPontuacao = Math.max(
    ...Object.values(pontuacao),
  );

  const perfisEmpatados = (
    Object.keys(pontuacao) as PerfilId[]
  ).filter(
    (perfil) => pontuacao[perfil] === maiorPontuacao,
  );

  if (perfisEmpatados.length === 1) {
    return perfisEmpatados[0];
  }

  const chaveDesempate = perfisEmpatados
    .sort()
    .join("|");

  const resultado = REGRAS_DESEMPATE[chaveDesempate];

  if (!resultado) {
    throw new Error(
      `Não existe regra de desempate para: ${chaveDesempate}`,
    );
  }

  return resultado;
}
