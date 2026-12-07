
import type { Quiz } from "../../domain/entities/Quiz";
import type { ResultadoQuiz } from "../../application/use_cases/CalcularResultado";

import { Footer } from "../components/Footer";

import { CartaPerfil } from "../components/CartaPerfil";

import "../styles/resultado.css";
import "../styles/footer.css";

import cartaArcoEFlecha from "../assets/image/cartas/arco-e-flecha.webp";
import cartaEspelho from "../assets/image/cartas/espelho.webp";
import cartaBalanca from "../assets/image/cartas/balanca.webp";
import cartaEspada from "../assets/image/cartas/espada.webp";
import versoCarta from "../assets/image/cartas/verso.webp";

interface ResultadoPageProps {
    quiz: Quiz;
    resultado: ResultadoQuiz;
    onReiniciar: () => void;
    onAbrirFichaTecnica: () => void;
}

const imagensCartas: Record<string, string> = {
    ARCO_E_FLECHA: cartaArcoEFlecha,
    ESPELHO: cartaEspelho,
    BALANCA: cartaBalanca,
    ESPADA: cartaEspada,
};

/**
 * Apresenta o resultado final do questionário.
 *
 * Identifica o perfil indicado a partir dos resultados calculados,
 * exibe sua carta correspondente e disponibiliza a opção de reiniciar
 * o questionário.
 *
 * @param quiz Estrutura do questionário com os perfis disponíveis.
 * @param resultado Resultado calculado a partir das respostas da tentativa.
 * @param onReiniciar Callback executado ao solicitar uma nova tentativa.
 */
export function ResultadoPage({
    quiz,
    resultado,
    onReiniciar,
    onAbrirFichaTecnica,
}: ResultadoPageProps) {
    const perfilIndicado = quiz.perfis.find((perfil) =>
        resultado.perfisMaisIndicados.some(
            (perfilResultado) => perfilResultado.id === perfil.id,
        ),
    );

    return (
        <main className="resultado-page">
            <section className="resultado-container">

                <div className="resultado-perfis">
                    {perfilIndicado && (
                        <CartaPerfil
                            key={perfilIndicado.id}
                            perfil={perfilIndicado}
                            imagemFrente={imagensCartas[perfilIndicado.id]}
                            imagemVerso={versoCarta}
                        />
                    )}
                </div>

                <div className="resultado-acoes">
                    <button
                        type="button"
                        className="resultado-botao"
                        onClick={onReiniciar}
                    >
                        REFAZER O QUIZ
                    </button>
                </div>
            </section>
            <Footer
                onAbrirFichaTecnica={onAbrirFichaTecnica}
            />
        </main>
    );
}
