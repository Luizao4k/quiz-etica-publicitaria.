import Bola from "../assets/image/bola.png";

interface FooterProps {
    onAbrirFichaTecnica: () => void;
}

export function Footer({
    onAbrirFichaTecnica,
}: FooterProps) {
    return (
        <footer className="quiz-footer">
            <button
                type="button"
                className="footer-ficha"
                onClick={onAbrirFichaTecnica}
                aria-label="Conheça a ficha técnica do Quiz"
            >
                <span className="footer-ficha-icone">
                    <img src={Bola} alt="Ícone de ficha técnica" />
                </span>

                <span className="footer-ficha-texto">
                    <strong>Por trás do Oráculo</strong>
                    <small>
                        Conheça quem fez este projeto acontecer.
                    </small>
                </span>

                <span
                    className="footer-ficha-seta"
                    aria-hidden="true"
                >
                    →
                </span>
            </button>

            <p className="footer-creditos">
                Quiz Oráculo da Ética Publicitária
            </p>
        </footer>
    );
}
