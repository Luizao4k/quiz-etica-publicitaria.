
import { useEffect, useId, useRef, useState } from "react";
import type { PointerEvent as EventoDePonteiro } from "react";

import type { Personalidade } from "../../domain/entities/Personalidade";
import { TopicosPerfil } from "./TopicosPerfil";
import type { ReferenciaAtiva } from "./TopicosPerfil";

import "../styles/carta.css";

/**
 * Intervalo, em milissegundos, aguardado antes de rolar até os tópicos
 * complementares após a abertura do acordeão.
 */
const ATRASO_ROLAGEM_MS = 380;

interface CartaPerfilProps {
    perfil: Personalidade;
    imagemFrente?: string;
    imagemVerso: string;
}

/**
 * Apresenta a carta correspondente ao perfil identificado no resultado.
 *
 * Controla a alternância entre as faces da carta, permitindo interações
 * por mouse e toque .
 *
 * Também gerencia a abertura dos tópicos complementares, a exibição
 * de referências associadas e os comportamentos de acessibilidade.
 *
 * @param perfil Dados do perfil, incluindo descrição e detalhes complementares.
 * @param imagemFrente Imagem utilizada na face frontal da carta.
 * @param imagemVerso Imagem utilizada na face posterior da carta.
 */
export function CartaPerfil({
    perfil,
    imagemFrente,
    imagemVerso,
}: CartaPerfilProps) {
    const [virada, setVirada] = useState(false);
    const [acordeaoAberto, setAcordeaoAberto] = useState(false);
    const [referenciaAtiva, setReferenciaAtiva] =
        useState<ReferenciaAtiva | null>(null);

    const painel = useRef<HTMLDivElement>(null);
    const idPainel = useId();

    const painelAberto = virada && acordeaoAberto;
    const balaoAberto = referenciaAtiva !== null;

    // Inverte a carta automaticamente quando o ponteiro do mouse entra na área.
    function aoEntrar(evento: EventoDePonteiro<HTMLElement>) {
        if (evento.pointerType !== "mouse") return;

        setVirada(true);
    }

    // Retorna à frente quando o mouse sai da carta.
    function aoSair(evento: EventoDePonteiro<HTMLElement>) {
        if (evento.pointerType !== "mouse") return;

        setVirada(false);
        setAcordeaoAberto(false);
        setReferenciaAtiva(null);
    }

    // Alterna a face da carta em dispositivos com interação por toque,
    // ignorando interações com botões e seleções de texto.
    function aoTocarNaCarta(evento: EventoDePonteiro<HTMLElement>) {
        if (evento.pointerType === "mouse") {
            return;
        }

        const alvo = evento.target;

        if (alvo instanceof Element && alvo.closest("button")) {
            return;
        }

        if (window.getSelection()?.toString()) {
            return;
        }

        setVirada((atual) => !atual);
        setReferenciaAtiva(null);
    }

    // Rolagem automática até os tópicos complementares.
    useEffect(() => {
        if (!painelAberto) return;

        const temporizador = window.setTimeout(() => {
            const reduzirMovimento = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
            ).matches;

            painel.current?.scrollIntoView({
                behavior: reduzirMovimento ? "auto" : "smooth",
                block: "start",
            });
        }, ATRASO_ROLAGEM_MS);

        return () => window.clearTimeout(temporizador);
    }, [painelAberto]);

    // Gerencia o fechamento das referências ativas por clique externo ou
    // pressionamento da tecla Esc.
    useEffect(() => {
        if (!balaoAberto) return;

        function aoClicar(evento: Event) {
            const alvo = evento.target;

            if (alvo instanceof Element) {
                const controle = alvo.closest(
                    "[data-expressao], [data-balao]",
                );

                if (controle && painel.current?.contains(controle)) {
                    return;
                }
            }

            setReferenciaAtiva(null);
        }

        function aoTeclar(evento: KeyboardEvent) {
            if (evento.key === "Escape") {
                setReferenciaAtiva(null);
            }
        }

        document.addEventListener("click", aoClicar);
        document.addEventListener("keydown", aoTeclar);

        return () => {
            document.removeEventListener("click", aoClicar);
            document.removeEventListener("keydown", aoTeclar);
        };
    }, [balaoAberto]);

    function alternarAcordeao() {
        setAcordeaoAberto((atual) => !atual);
        setReferenciaAtiva(null);
    }

    /**
     * Alterna a referência bibliográfica ativa.
     *
     * Fecha o balão quando a expressão selecionada já está aberta
     * ou atualiza a referência quando uma nova expressão é selecionada.
     *
     * @param nova Referência associada à expressão selecionada.
     */
    function alternarReferencia(nova: ReferenciaAtiva) {
        setReferenciaAtiva((atual) =>
            atual &&
                atual.topico === nova.topico &&
                atual.trecho === nova.trecho
                ? null
                : nova,
        );
    }

    return (
        <article
            className="carta"
            aria-label={perfil.titulo}
            onPointerEnter={aoEntrar}
            onPointerLeave={aoSair}
        >
            <div className="carta-palco">
                <div className="carta-giro" data-virada={virada}>
                    <div
                        className="carta-face carta-frente"
                        onPointerUp={aoTocarNaCarta}
                        inert={virada}
                        aria-hidden={virada}
                    >
                        {imagemFrente ? (
                            <img
                                className="carta-imagem"
                                src={imagemFrente}
                                alt={perfil.titulo}
                                draggable={false}
                            />
                        ) : (
                            <div className="carta-sem-imagem">
                                {perfil.titulo}
                            </div>
                        )}

                        {!virada && (
                            <div
                                className="carta-mao"
                                aria-hidden="true"
                            >
                                <svg
                                    className="mao-apontando"
                                    viewBox="0 0 24 24"
                                    focusable="false"
                                >
                                    <circle
                                        className="mao-onda"
                                        cx="12"
                                        cy="12"
                                        r="9"
                                    />

                                    <path
                                        className="mao-preenchimento"
                                        d="M12 2a2 2 0 0 0-2 2v8.2l-1.3-1.3a2 2 0 0 0-2.8 2.8l4.5 4.5a4 4 0 0 0 2.8 1.2h1.3a4 4 0 0 0 4-4V9a2 2 0 0 0-4 0V4a2 2 0 0 0-2-2Z"
                                    />
                                </svg>
                            </div>
                        )}
                    </div>

                    <div
                        className="carta-face carta-verso"
                        onPointerUp={aoTocarNaCarta}
                        inert={!virada}
                        aria-hidden={!virada}
                    >
                        <img
                            className="carta-imagem"
                            src={imagemVerso}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                        />

                        <div className="carta-verso-conteudo">
                            <p className="carta-descricao">
                                {perfil.descricao}
                            </p>

                            {perfil.detalhes.length > 0 && (
                                <button
                                    type="button"
                                    className="carta-leia-mais"
                                    onClick={alternarAcordeao}
                                    aria-expanded={acordeaoAberto}
                                    aria-controls={idPainel}
                                >
                                    <span>
                                        LEIA MAIS SOBRE O SEU PERFIL
                                    </span>

                                    <svg
                                        className="carta-leia-mais-seta"
                                        viewBox="0 0 16 16"
                                        aria-hidden="true"
                                        focusable="false"
                                    >
                                        <path d="M3 6l5 5 5-5" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div
                ref={painel}
                id={idPainel}
                className="carta-acordeao"
                data-aberto={painelAberto}
                inert={!painelAberto}
                aria-hidden={!painelAberto}
            >
                <div className="carta-acordeao-interno">
                    <section
                        className="carta-acordeao-conteudo"
                        aria-label={`Leitura complementar sobre o perfil ${perfil.titulo}`}
                    >
                        <TopicosPerfil
                            detalhes={perfil.detalhes}
                            ativa={referenciaAtiva}
                            onAlternar={alternarReferencia}
                        />
                    </section>
                </div>
            </div>
        </article>
    );
}
