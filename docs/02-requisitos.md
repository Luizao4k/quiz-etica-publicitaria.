# Requisitos e regras de negócio

Os códigos abaixo são utilizados como referência nos testes automatizados e no README. As descrições representam os comportamentos implementados na aplicação. Em caso de divergência, prevalece a especificação oficial do projeto.

## Requisitos funcionais

| Código | Comportamento | Onde está implementado | Teste automatizado |
|---|---|---|---|
| RF01 | Consultar respostas anteriores sem alterá-las. | `Tentativa` | `Tentativa.test.ts` |
| RF03 | Permitir virar a carta de resultado para consultar seu conteúdo. | `CartaPerfil` | Não há |
| RF04 | Disponibilizar leitura complementar em formato de acordeão. | `CartaPerfil`, `TopicosPerfil` | Não há |
| RF05 | Exibir balão com referências teóricas associadas a cada perfil. | `montarPerfil`, `BalaoReferencias` | `montarPerfil.test.ts` (associação) |
| RF06, RF07 | Sortear a ordem das situações e das alternativas. | `prepararTentativa` | `prepararTentativa.test.ts` |

### Critérios de aceitação — RF03

- A carta deve permitir a visualização da frente e do verso.
- Em computadores, a interação deve preservar o comportamento de rotação por mouse.
- Em celulares e tablets com interação por toque, deve ser apresentado um indicador visual de rotação no centro da carta.
- O indicador deve possuir transparência e animação de pulsação suave, sem prejudicar a leitura do conteúdo.
- O indicador deve desaparecer após a primeira interação por toque que efetivamente virar a carta.
- O indicador não deve reaparecer durante a mesma visualização da carta.
- O indicador não deve ser exibido em dispositivos que utilizam interação por mouse.
- A animação deve respeitar a preferência do usuário por redução de movimento (`prefers-reduced-motion`).

## Regras de negócio

| Código | Regra | Teste automatizado |
|---|---|---|
| RN01 | Uma resposta registrada não pode ser alterada. | `Tentativa.test.ts` |
| RN03 | As referências de um perfil não podem aparecer em outro. | `montarPerfil.test.ts` |
| RN04 | O sorteio não pode alterar o conteúdo, o perfil associado nem o resultado. | `prepararTentativa.test.ts`, `Tentativa.test.ts` |
| RN05 | Cada execução deve ser independente das anteriores. | `prepararTentativa.test.ts` |
| RN06 | Cada situação deve aparecer exatamente uma vez por execução. | `prepararTentativa.test.ts` |

## Outras regras implementadas

- Só é possível avançar para a próxima situação depois de registrar uma resposta.
- Avançar a partir da última situação encerra a tentativa.
- O resultado apresentado corresponde sempre a um único perfil, conforme as regras de pontuação descritas em [Pontuação](04-pontuacao.md).