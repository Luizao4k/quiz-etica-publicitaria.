
/**
 * Identificadores dos perfis disponíveis no questionário.
 */
export type PerfilId =
  | "ARCO_E_FLECHA"
  | "ESPELHO"
  | "BALANCA"
  | "ESPADA";

/**
 * Mapeia os identificadores das alternativas aos seus respectivos perfis.
 *
 * A chave externa representa o identificador da questão.
 * A chave interna representa o identificador da alternativa.
 *
 * Os dados são uma cópia reduzida do situacoe.json e são utilizados
 * pelo servidor para validar respostas e calcular resultados.
 */
export const QUESTOES = {
  s1: {
    "s1-a1": "ARCO_E_FLECHA",
    "s1-a2": "BALANCA",
    "s1-a3": "ESPADA",
    "s1-a4": "ESPELHO",
  },

  s2: {
    "s2-a1": "ARCO_E_FLECHA",
    "s2-a2": "ESPELHO",
    "s2-a3": "ESPADA",
    "s2-a4": "BALANCA",
  },

  s3: {
    "s3-a1": "ARCO_E_FLECHA",
    "s3-a2": "ESPELHO",
    "s3-a3": "BALANCA",
    "s3-a4": "ESPADA",
  },

  s4: {
    "s4-a1": "ARCO_E_FLECHA",
    "s4-a2": "ESPELHO",
    "s4-a3": "BALANCA",
    "s4-a4": "ESPADA",
  },

  s5: {
    "s5-a1": "ESPELHO",
    "s5-a2": "ARCO_E_FLECHA",
    "s5-a3": "BALANCA",
    "s5-a4": "ESPADA",
  },

  s6: {
    "s6-a1": "BALANCA",
    "s6-a2": "ARCO_E_FLECHA",
    "s6-a3": "ESPELHO",
    "s6-a4": "ESPADA",
  },

  s7: {
    "s7-a1": "ARCO_E_FLECHA",
    "s7-a2": "ESPELHO",
    "s7-a3": "BALANCA",
    "s7-a4": "ESPADA",
  },

  s8: {
    "s8-a1": "ARCO_E_FLECHA",
    "s8-a2": "ESPELHO",
    "s8-a3": "BALANCA",
    "s8-a4": "ESPADA",
  },

  s9: {
    "s9-a1": "ARCO_E_FLECHA",
    "s9-a2": "ESPELHO",
    "s9-a3": "ESPADA",
    "s9-a4": "BALANCA",
  },

  s10: {
    "s10-a1": "ESPELHO",
    "s10-a2": "ARCO_E_FLECHA",
    "s10-a3": "BALANCA",
    "s10-a4": "ESPADA",
  },

  s11: {
    "s11-a1": "ARCO_E_FLECHA",
    "s11-a2": "ESPELHO",
    "s11-a3": "ESPADA",
    "s11-a4": "BALANCA",
  },

  s12: {
    "s12-a1": "ARCO_E_FLECHA",
    "s12-a2": "ESPELHO",
    "s12-a3": "BALANCA",
    "s12-a4": "ESPADA",
  },

  s13: {
    "s13-a1": "ARCO_E_FLECHA",
    "s13-a2": "ESPELHO",
    "s13-a3": "BALANCA",
    "s13-a4": "ESPADA",
  },
} as const satisfies Record<string, Record<string, PerfilId>>;

/**
 * Quantidade oficial de questões do questionário.
 */
export const QUANTIDADE_QUESTOES = 13;
