
import { describe, expect, it, vi } from "vitest";

import { RegistrarParticipacao } from "../../src/application/use_cases/RegistrarParticipacao";
import type {
  NovaParticipacao,
  ParticipacaoRepository,
} from "../../src/application/repositories/ParticipacaoRepository";

describe("RegistrarParticipacao", () => {
  const participacao: NovaParticipacao = {
    respostas: [
      { questaoId: "s1", alternativaId: "s1-a1" },
      { questaoId: "s2", alternativaId: "s2-a2" },
    ],
    duracaoSegundos: 120,
  };

  it("deve encaminhar os dados da participação ao repositório", async () => {
    const registrar = vi.fn().mockResolvedValue(undefined);

    const repositorio: ParticipacaoRepository = {
      registrar,
    };

    const casoDeUso = new RegistrarParticipacao(repositorio);

    await casoDeUso.executar(participacao);

    expect(registrar).toHaveBeenCalledOnce();
    expect(registrar).toHaveBeenCalledWith(participacao);
  });

  it("deve aguardar a conclusão do registro", async () => {
    let registroConcluido = false;

    const repositorio: ParticipacaoRepository = {
      registrar: async () => {
        await Promise.resolve();
        registroConcluido = true;
      },
    };

    const casoDeUso = new RegistrarParticipacao(repositorio);

    await casoDeUso.executar(participacao);

    expect(registroConcluido).toBe(true);
  });

  it("deve propagar erros do repositório", async () => {
    const erro = new Error("Falha ao registrar participação.");

    const repositorio: ParticipacaoRepository = {
      registrar: vi.fn().mockRejectedValue(erro),
    };

    const casoDeUso = new RegistrarParticipacao(repositorio);

    await expect(
      casoDeUso.executar(participacao),
    ).rejects.toBe(erro);
  });
});
