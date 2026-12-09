
import { useCallback, useEffect, useRef, useState } from "react";

import { CarregarQuiz } from "./application/use_cases/CarregarQuiz";
import { prepararTentativa } from "./application/services/prepararTentativa";
import { prepararParticipacao } from "./application/services/prepararParticipacao";
import { CalcularResultado } from "./application/use_cases/CalcularResultado";
import { RegistrarParticipacao } from "./application/use_cases/RegistrarParticipacao";

import { QuizRepositoryJson } from "./infrastructure/repositories/QuizRepositoryJson";
import { SupabaseParticipacaoRepository } from "./infrastructure/repositories/participacao/SupabaseParticipacaoRepository";

import type { Tentativa } from "./domain/entities/Tentativa";

import { FichaTecnicaPage } from "./presentation/pages/FichaTecnicaPage";
import { InicioPage } from "./presentation/pages/InicioPage";
import { QuizPage } from "./presentation/pages/QuizPage";
import { ResultadoPage } from "./presentation/pages/ResultadoPage";

const repositorio = new QuizRepositoryJson();
const carregarQuiz = new CarregarQuiz(repositorio);
const calcularResultado = new CalcularResultado();

const repositorioParticipacao = new SupabaseParticipacaoRepository();
const registrarParticipacao = new RegistrarParticipacao(
  repositorioParticipacao,
);

function App() {
  const [tentativa, setTentativa] = useState<Tentativa | null>(null);

  // Controla a exibição da página de ficha técnica.
  const [mostrarFichaTecnica, setMostrarFichaTecnica] = useState(false);

  // Registra o instante inicial da execução atual do quiz.
  const inicioTentativa = useRef<number | null>(null);

  // Impede o envio duplicado da mesma participação.
  const participacaoEnviada = useRef(false);

  // Cada troca de tela ou de situação começa no topo da página.
  const posicao = mostrarFichaTecnica
    ? "ficha-tecnica"
    : !tentativa
      ? "inicio"
      : tentativa.finalizada
        ? "resultado"
        : tentativa.indiceAtual;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [posicao]);

  /**
   * Inicia uma nova execução do questionário.
   *
   * Reinicia os controles de duração e registro para que cada execução
   * seja contabilizada como uma participação independente.
   */
  function iniciarQuiz() {
    setMostrarFichaTecnica(false);

    inicioTentativa.current = performance.now();
    participacaoEnviada.current = false;

    setTentativa(prepararTentativa(carregarQuiz.executar()));
  }

  // As transições usam a forma funcional do setState e só agem quando a regra
  // da tentativa permite, evitando erros por cliques repetidos ou atrasados.
  const responder = useCallback((opcaoId: string) => {
    setTentativa((atual) =>
      atual?.podeResponder ? atual.responder(opcaoId) : atual,
    );
  }, []);

  const avancar = useCallback(() => {
    setTentativa((atual) => (atual?.podeAvancar ? atual.avancar() : atual));
  }, []);

  const voltar = useCallback(() => {
    setTentativa((atual) => (atual?.podeVoltar ? atual.voltar() : atual));
  }, []);

  /**
   * Registra a participação quando a tentativa é finalizada.
   *
   * O resultado do quiz não depende do sucesso dessa operação.
   * Uma falha na coleta não impede a continuidade da experiência.
   */
  useEffect(() => {
    if (!tentativa?.finalizada || participacaoEnviada.current) {
      return;
    }
    console.log("TESTE: efeito de registro executado", {
      finalizada: tentativa?.finalizada,
      participacaoEnviada: participacaoEnviada.current,
    });

    participacaoEnviada.current = true;

    try {
      const inicio = inicioTentativa.current;

      if (inicio === null) {
        throw new Error(
          "Não foi possível identificar o início da execução do quiz.",
        );
      }

      const duracaoSegundos = Math.round(
        (performance.now() - inicio) / 1000,
      );

      const participacao = prepararParticipacao(
        tentativa,
        duracaoSegundos,
      );

      registrarParticipacao.executar(participacao).catch((erro: unknown) => {
        console.error("Falha ao registrar participação:", erro);
      });
    } catch (erro) {
      console.error("Falha ao preparar participação:", erro);
    }
  }, [tentativa]);

  // Exibe a ficha técnica sem alterar a tentativa do participante.
  if (mostrarFichaTecnica) {
    return (
      <FichaTecnicaPage
        onVoltar={() => setMostrarFichaTecnica(false)}
      />
    );
  }

  if (!tentativa) {
    return <InicioPage onIniciar={iniciarQuiz} />;
  }

  if (tentativa.finalizada) {
    const resultado = calcularResultado.executar(
      tentativa.quiz.perfis,
      tentativa.quiz.situacoes,
      tentativa.opcoesSelecionadas(),
    );

    return (
      <ResultadoPage
        quiz={tentativa.quiz}
        resultado={resultado}
        onReiniciar={iniciarQuiz}
        onAbrirFichaTecnica={() => setMostrarFichaTecnica(true)}
      />
    );
  }

  return (
    <QuizPage
      tentativa={tentativa}
      onResponder={responder}
      onAvancar={avancar}
      onVoltar={voltar}
    />
  );
}

export default App;
