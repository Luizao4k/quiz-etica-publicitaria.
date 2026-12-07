# Interface

## Telas

| Tela | Arquivo | Comportamento |
|---|---|---|
| Inicial | `InicioPage` | Arte de abertura com o botão de iniciar |
| Situações | `QuizPage` | Contador, barra de progresso, enunciado, alternativas A–D, ANTERIOR e PRÓXIMO. Avança 700 ms após a escolha |
| Resultado | `ResultadoPage` | Carta do perfil, REFAZER O QUIZ e rodapé |
| Ficha técnica | `FichaTecnicaPage` | Instituições, apresentação e equipe |

## Componentes

- **`CartaPerfil`:** vira com o mouse ou ao toque; o verso traz resumo e o botão LEIA MAIS SOBRE O SEU PERFIL.
- **`TopicosPerfil`:** lista os tópicos e destaca as expressões com referência.
- **`BalaoReferencias`:** mostra as obras; fecha com Esc ou clique fora.
- **`Footer`:** acesso à ficha técnica.

## Estilos

- CSS puro, um arquivo por tela ou componente em `src/presentation/styles/`; estilos globais em `src/index.css`.
- Fonte Tahoma incluída no projeto como `TahomaQuiz`.
- Fundo roxo (`#312964`) com imagem fixa.
- Largura mínima de 320 px, com ajustes responsivos por `@media`.

## Acessibilidade

- A carta do resultado também pode ser virada pelo teclado.
- A confirmação de cada resposta é anunciada por leitores de tela (`role="status"`).
- A barra de progresso usa `role="progressbar"`.
- As expressões com referência respondem a Enter e Espaço.
- A preferência por movimento reduzido (`prefers-reduced-motion`) é respeitada.
