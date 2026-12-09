
import type {
  NovaParticipacao,
  ParticipacaoRepository,
} from "../repositories/ParticipacaoRepository";

/**
 * Caso de uso responsável por registrar uma participação no questionário.
 *
 * Coordena o envio dos dados da participação para o repositório,
 * mantendo a aplicação independente da tecnologia de persistência.
 */
export class RegistrarParticipacao {
  /** Repositório responsável pelo registro das participações. */
  private readonly repositorio: ParticipacaoRepository;

  /**
   * Cria uma instância do caso de uso.
   *
   * @param repositorio Implementação do contrato de registro de participações.
   */
  constructor(repositorio: ParticipacaoRepository) {
    this.repositorio = repositorio;
  }

  /**
   * Executa o registro de uma participação.
   *
   * @param participacao Dados da participação, incluindo respostas e duração.
   * @returns Promise resolvida quando o registro for concluído.
   * @throws Error quando ocorrer uma falha durante o registro.
   */
  async executar(participacao: NovaParticipacao): Promise<void> {
    await this.repositorio.registrar(participacao);
  }
}
