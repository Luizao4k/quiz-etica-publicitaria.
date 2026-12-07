
import { useCallback, useEffect, useState } from "react";

import { CarregarQuiz } from "./application/use_cases/CarregarQuiz";
import { prepararTentativa } from "./application/services/prepararTentativa";
import { CalcularResultado } from "./application/use_cases/CalcularResultado";

import { QuizRepositoryJson } from "./infrastructure/repositories/QuizRepositoryJson";

import type { Tentativa } from "./domain/entities/Tentativa";

import { FichaTecnicaPage } from "./presentation/pages/FichaTecnicaPage";
import { InicioPage } from "./presentation/pages/InicioPage";
import { QuizPage } from "./presentation/pages/QuizPage";
import { ResultadoPage } from "./presentation/pages/ResultadoPage";

const repositorio = new QuizRepositoryJson();
const carregarQuiz = new CarregarQuiz(repositorio);
const calcularResultado = new CalcularResultado();

function App() {
  const [tentativa, setTentativa] = useState<Tentativa | null>(null);

  // Controla a exibição da página de ficha técnica.
  const [mostrarFichaTecnica, setMostrarFichaTecnica] = useState(false);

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

  function iniciarQuiz() {
    setMostrarFichaTecnica(false);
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
