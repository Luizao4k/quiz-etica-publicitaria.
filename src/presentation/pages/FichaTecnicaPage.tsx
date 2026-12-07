import "../styles/ficha-tecnica.css";

import logoOpetic from "../assets/image/instituicoes/Opetic.png";
import logoOficina from "../assets/image/instituicoes/Oficina-de-criação.png";
import logoFacom from "../assets/image/instituicoes/FacomUFPA.png";
import logoUfpa from "../assets/image/instituicoes/UFPA.png";
import logoCnpq from "../assets/image/instituicoes/CNPq.png";

interface FichaTecnicaPageProps {
    onVoltar: () => void;
}

const equipeEsquerda = [
    {
        cargo: "Coordenação Geral",
        integrantes: ["Fábio Hansen"],
    },
    {
        cargo: "Concepção, Pesquisa, Fundamentação e Conteúdo",
        integrantes: [
            "Emilly Ananda Monteiro Fontineli",
            "Gabriella Daud Quaresma Peres",
            "Jordan Castro Damasceno",
            "Laysse de Nazaré Oliveira de Sousa",
            "Fábio Hansen",
        ],
    },
    {
        cargo: "Direção de Arte",
        integrantes: ["Marcio de Oliveira Almeida Novelino"],
    },
];

const equipeDireita = [
    {
        cargo: "Ilustrações",
        integrantes: ["Heitor Maués Rodrigues"],
    },
    {
        cargo: "Programação",
        integrantes: ["Luiz Paulo Moraes Mesquita"],
    },
    {
        cargo: "Revisão e Validação",
        integrantes: ["Gabriella Daud Quaresma Peres"],
    },
    {
        cargo: "Colaboração",
        integrantes: ["Thaíssa Gabrielle Silva Caldas"],
    },
];

interface CreditoProps {
    cargo: string;
    integrantes: string[];
}

function Credito({ cargo, integrantes }: CreditoProps) {
    return (
        <div className="ficha-credito">
            <h3>{cargo}</h3>

            {integrantes.map((integrante) => (
                <p key={integrante}>{integrante}</p>
            ))}
        </div>
    );
}

export function FichaTecnicaPage({
    onVoltar,
}: FichaTecnicaPageProps) {
    return (
        <main className="ficha-tecnica-page">

            <section className="ficha-tecnica-container">

                <div className="ficha-instituicoes">

                    <div className="ficha-instituicoes">

                        <div className="ficha-instituicao">
                            <strong>Realização:</strong>

                            <img
                                src={logoOpetic}
                                alt="OPETIC - Observatório de Publicidade e Ética no Consumo"
                                className="logo-instituicao logo-opetic"
                            />
                        </div>

                        <div className="ficha-instituicao">
                            <strong>Apoio:</strong>

                            <img
                                src={logoOficina}
                                alt="Oficina de Criação da UFPA"
                                className="logo-instituicao"
                            />

                            <img
                                src={logoFacom}
                                alt="Faculdade de Comunicação da UFPA"
                                className="logo-instituicao"
                            />

                            <img
                                src={logoUfpa}
                                alt="Universidade Federal do Pará"
                                className="logo-instituicao"
                            />

                            <img
                                src={logoCnpq}
                                alt="Conselho Nacional de Desenvolvimento Científico e Tecnológico"
                                className="logo-instituicao"
                            />
                        </div>

                    </div>

                </div>

                <div className="ficha-conteudo">

                    <section className="ficha-apresentacao">
                        <p>
                            O Quiz Oráculo da Ética Publicitária é um
                            produto de divulgação científica do
                            Observatório de Publicidade e Ética no
                            Consumo (Opetic) que transforma conhecimentos
                            em uma experiência interativa de aprendizagem.
                        </p>

                        <p>
                            Ele é resultado de um trabalho coletivo,
                            articulando pesquisa científica, comunicação,
                            educação e tecnologia para promover a
                            circulação do conhecimento produzido sobre
                            ética na atividade publicitária.
                        </p>
                    </section>

                    <section className="ficha-equipe">

                        <div>
                            {equipeEsquerda.map((item) => (
                                <Credito
                                    key={item.cargo}
                                    cargo={item.cargo}
                                    integrantes={item.integrantes}
                                />
                            ))}
                        </div>

                        <div>
                            {equipeDireita.map((item) => (
                                <Credito
                                    key={item.cargo}
                                    cargo={item.cargo}
                                    integrantes={item.integrantes}
                                />
                            ))}
                        </div>

                    </section>

                </div>

                <button
                    type="button"
                    className="ficha-voltar"
                    onClick={onVoltar}
                >
                    <span aria-hidden="true">←</span>
                    VOLTAR AO RESULTADO
                </button>

            </section>

        </main>
    );
}
