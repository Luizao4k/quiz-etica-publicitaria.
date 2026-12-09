
/**
 * Representa uma resposta individual registrada pelo participante.
 *
 * Relaciona uma situação do questionário à alternativa selecionada.
 */
export interface RespostaParticipacao {
  /** Identificador da situação respondida. */
  questaoId: string;

  /** Identificador da alternativa selecionada. */
  alternativaId: string;
}

/**
 * Representa os dados necessários para registrar uma participação no quiz.
 *
 * Contém as respostas fornecidas pelo participante e a duração total
 * da execução do questionário.
 */
export interface NovaParticipacao {
  /** Respostas registradas durante a execução do questionário. */
  respostas: RespostaParticipacao[];

  /** Tempo total de execução do questionário, em segundos. */
  duracaoSegundos: number;
}

/**
 * Define o contrato para registro das participações no questionário.
 *
 * A aplicação depende desta abstração, sem conhecer detalhes da tecnologia
 * utilizada para persistir os dados.
 *
 * As implementações concretas são responsáveis pela comunicação com o
 * mecanismo de persistência e pelo tratamento de eventuais falhas.
 */
export interface ParticipacaoRepository {
  /**
   * Registra uma nova participação no questionário.
   *
   * @param participacao Dados da participação, incluindo respostas e duração.
   * @returns Promise resolvida quando o registro for concluído.
   * @throws Error quando não for possível registrar a participação.
   */
  registrar(participacao: NovaParticipacao): Promise<void>;
}
