
import { beforeEach, describe, expect, it, vi } from "vitest";

const { invokeMock } = vi.hoisted(() => ({
  invokeMock: vi.fn(),
}));

vi.mock(
  "../../src/infrastructure/repositories/config/supabaseCliente",
  () => ({
    supabaseClient: {
      functions: {
        invoke: invokeMock,
      },
    },
  }),
);

import { supabaseClient } from "../../src/infrastructure/repositories/config/supabaseCliente";
import { SupabaseParticipacaoRepository } from "../../src/infrastructure/repositories/participacao/SupabaseParticipacaoRepository";

import type { NovaParticipacao } from "../../src/application/repositories/ParticipacaoRepository";

describe("SupabaseParticipacaoRepository", () => {
  const repositorio = new SupabaseParticipacaoRepository();

  const participacao: NovaParticipacao = {
    respostas: [
      {
        questaoId: "s1",
        alternativaId: "s1-a1",
      },
      {
        questaoId: "s2",
        alternativaId: "s2-a2",
      },
    ],
    duracaoSegundos: 120,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve chamar a Edge Function registrar-participacao", async () => {
    invokeMock.mockResolvedValue({
      data: { sucesso: true },
      error: null,
    });

    await repositorio.registrar(participacao);

    expect(supabaseClient.functions.invoke).toHaveBeenCalledOnce();

    expect(supabaseClient.functions.invoke).toHaveBeenCalledWith(
      "registrar-participacao",
      expect.any(Object),
    );
  });

  it("deve converter as respostas para o formato esperado pela Edge Function", async () => {
    invokeMock.mockResolvedValue({
      data: { sucesso: true },
      error: null,
    });

    await repositorio.registrar(participacao);

    expect(invokeMock).toHaveBeenCalledWith(
      "registrar-participacao",
      {
        body: {
          respostas: [
            {
              questao_id: "s1",
              alternativa_id: "s1-a1",
            },
            {
              questao_id: "s2",
              alternativa_id: "s2-a2",
            },
          ],
          duracao_segundos: 120,
        },
      },
    );
  });

  it("deve concluir o registro quando o Supabase não retornar erro", async () => {
    invokeMock.mockResolvedValue({
      data: { sucesso: true },
      error: null,
    });

    await expect(
      repositorio.registrar(participacao),
    ).resolves.toBeUndefined();
  });

  it("deve lançar erro quando o Supabase retornar uma falha", async () => {
    invokeMock.mockResolvedValue({
      data: null,
      error: {
        message: "Falha na Edge Function.",
      },
    });

    await expect(
      repositorio.registrar(participacao),
    ).rejects.toThrow(
      "Não foi possível registrar a participação: Falha na Edge Function.",
    );
  });

  it("deve propagar falhas inesperadas de comunicação", async () => {
    const erro = new Error("Falha de conexão.");

    invokeMock.mockRejectedValue(erro);

    await expect(
      repositorio.registrar(participacao),
    ).rejects.toBe(erro);
  });
});
