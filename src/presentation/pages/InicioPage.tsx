import imagemInicio from "../assets/image/tela-inicial/inicio.png";
import "../styles/inicio.css";

interface InicioPageProps {
  onIniciar: () => void;
}

/**
 * Apresenta a tela inicial do questionário.
 *
 * Exibe a arte de abertura e disponibiliza a ação para iniciar
 * a experiência por meio do botão de início.
 *
 * @param onIniciar Callback executado ao iniciar o questionário.
 */
export function InicioPage({ onIniciar }: InicioPageProps) {
  return (
    <main className="inicio-page">
      <div className="inicio-arte">
        <img
          className="inicio-imagem"
          src={imagemInicio}
          alt="Oráculo da Ética Publicitária. O que as cartas revelam sobre o seu perfil profissional?"
        />

        <button
          className="inicio-botao"
          type="button"
          onClick={onIniciar}
          aria-label="Iniciar quiz"
        />
      </div>
    </main>
  );
}