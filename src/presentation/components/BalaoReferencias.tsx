
import type { CSSProperties, RefObject } from "react";
import type { Referencia } from "../../domain/entities/Referencia";

interface BalaoReferenciasProps {
    referencia: Referencia;
    setaX: number;
    id: string;
    refElemento: RefObject<HTMLDivElement | null>;
}

/**
 * Apresenta as obras bibliográficas associadas a uma expressão destacada.
 *
 * @param referencia Referência teórica com as obras bibliográficas.
 * @param setaX Posição horizontal da seta em relação ao texto.
 * @param id Identificador utilizado para associar o balão à expressão.
 * @param refElemento Referência ao elemento para controle da rolagem.
 */
export function BalaoReferencias({
    referencia,
    setaX,
    id,
    refElemento,
}: BalaoReferenciasProps) {
    return (
        <div
            ref={refElemento}
            className="balao"
            id={id}
            role="note"
            data-balao=""
            style={
                {
                    "--seta-x": `${setaX}px`,
                } as CSSProperties
            }
        >
            <p className="balao-titulo">
                {referencia.obras.length > 1
                    ? "Referências"
                    : "Referência"}
            </p>

            <ul className="balao-obras">
                {referencia.obras.map((obra) => (
                    <li key={`${obra.autor}-${obra.titulo}`}>
                        <span className="balao-autor">
                            {obra.autor}.
                        </span>{" "}
                        <cite>{obra.titulo}</cite>.
                    </li>
                ))}
            </ul>
        </div>
    );
}
