
import { Fragment, useEffect, useId, useRef } from "react";
import type { KeyboardEvent, MouseEvent } from "react";

import type { Detalhe } from "../../domain/entities/Detalhe";
import type { Referencia } from "../../domain/entities/Referencia";

import { BalaoReferencias } from "./BalaoReferencias";

/**
 * Expressão destacada cujo balão de referências está aberto.
 *
 * A ocorrência é identificada pela posição (tópico e trecho), pois a mesma
 * referência pode destacar a expressão em mais de um ponto do texto.
 */
export interface ReferenciaAtiva {
    topico: number;
    trecho: number;
    referencia: Referencia;
    /** Posição horizontal da seta do balão, a partir da borda esquerda do texto. */
    setaX: number;
}

interface TopicosPerfilProps {
    detalhes: Detalhe[];
    ativa: ReferenciaAtiva | null;
    onAlternar: (ativa: ReferenciaAtiva) => void;
}

/**
 * Apresenta os tópicos complementares de um perfil.
 *
 * Percorre os detalhes do perfil, destacando expressões que possuem
 * referências teóricas associadas.
 *
 * Permite consultar as obras por meio de interações com mouse,
 * toque e teclado, mantendo o controle da referência ativa
 * compartilhado com o componente pai.
 *
 * @param detalhes Tópicos e respectivos trechos textuais do perfil.
 * @param ativa Expressão cuja referência está atualmente aberta.
 * @param onAlternar Callback para atualizar a referência ativa.
 */
export function TopicosPerfil({
    detalhes,
    ativa,
    onAlternar,
}: TopicosPerfilProps) {
    const idBalao = useId();
    const balao = useRef<HTMLDivElement>(null);
    const chaveAtiva = ativa ? `${ativa.topico}-${ativa.trecho}` : null;

    // Rola até o balão quando ele abre, caso esteja parcialmente fora da tela.
    useEffect(() => {
        if (chaveAtiva === null) {
            return;
        }

        const reduzirMovimento = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;

        balao.current?.scrollIntoView({
            block: "nearest",
            behavior: reduzirMovimento ? "auto" : "smooth",
        });
    }, [chaveAtiva]);

    function acionar(
        evento: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>,
        topico: number,
        trecho: number,
        referencia: Referencia,
    ) {
        const expressao = evento.currentTarget;
        const texto = expressao.closest("p");
        const retanguloExpressao =
            expressao.getClientRects()[0] ?? expressao.getBoundingClientRect();
        const retanguloTexto = texto?.getBoundingClientRect();

        // A seta aponta para o centro da expressão, considerando sua primeira linha.
        const setaX = retanguloTexto
            ? Math.min(
                Math.max(
                    retanguloExpressao.left +
                    retanguloExpressao.width / 2 -
                    retanguloTexto.left,
                    16,
                ),
                Math.max(retanguloTexto.width - 16, 16),
            )
            : 24;

        onAlternar({ topico, trecho, referencia, setaX });
    }

    function aoPassarMouse(
        evento: MouseEvent<HTMLElement>,
        topico: number,
        trecho: number,
        referencia: Referencia,
    ) {
        if (!window.matchMedia("(hover: hover)").matches) {
            return;
        }

        acionar(evento, topico, trecho, referencia);
    }

    return (
        <ol className="topicos" role="list">
            {detalhes.map((detalhe, indiceTopico) => {
                const ativaNoTopico =
                    ativa !== null && ativa.topico === indiceTopico
                        ? ativa
                        : null;

                return (
                    <li className="topico" key={indiceTopico}>
                        <span className="topico-numero" aria-hidden="true">
                            {indiceTopico + 1}
                        </span>

                        <div className="topico-corpo">
                            <p className="topico-texto">
                                {detalhe.trechos.map((trecho, indiceTrecho) => {
                                    const referencia = trecho.referencia;

                                    if (!referencia) {
                                        return (
                                            <Fragment key={indiceTrecho}>
                                                {trecho.texto}
                                            </Fragment>
                                        );
                                    }

                                    const aberta =
                                        ativaNoTopico?.trecho === indiceTrecho;

                                    return (
                                        <span
                                            key={indiceTrecho}
                                            className="expressao"
                                            role="button"
                                            tabIndex={0}
                                            data-expressao=""
                                            aria-expanded={aberta}
                                            aria-controls={
                                                aberta ? idBalao : undefined
                                            }
                                            onMouseEnter={(evento) =>
                                                aoPassarMouse(
                                                    evento,
                                                    indiceTopico,
                                                    indiceTrecho,
                                                    referencia,
                                                )
                                            }
                                            onMouseLeave={() => {
                                                if (
                                                    window.matchMedia(
                                                        "(hover: hover)",
                                                    ).matches
                                                ) {
                                                    onAlternar({
                                                        topico: indiceTopico,
                                                        trecho: indiceTrecho,
                                                        referencia,
                                                        setaX: 0,
                                                    });
                                                }
                                            }}
                                            onClick={(evento) => {
                                                if (
                                                    !window.matchMedia(
                                                        "(hover: hover)",
                                                    ).matches
                                                ) {
                                                    acionar(
                                                        evento,
                                                        indiceTopico,
                                                        indiceTrecho,
                                                        referencia,
                                                    );
                                                }
                                            }}
                                            onKeyDown={(evento) => {
                                                if (
                                                    evento.key === "Enter" ||
                                                    evento.key === " "
                                                ) {
                                                    evento.preventDefault();
                                                    acionar(
                                                        evento,
                                                        indiceTopico,
                                                        indiceTrecho,
                                                        referencia,
                                                    );
                                                }
                                            }}
                                        >
                                            {trecho.texto}
                                        </span>
                                    );
                                })}
                            </p>

                            {ativaNoTopico && (
                                <BalaoReferencias
                                    referencia={ativaNoTopico.referencia}
                                    setaX={ativaNoTopico.setaX}
                                    id={idBalao}
                                    refElemento={balao}
                                />
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
