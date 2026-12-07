# Arquitetura

O código é separado em camadas em `src/`.

| Camada | Responsabilidade | Principais arquivos |
|---|---|---|
| `domain` | Entidades e regras centrais | `Tentativa`, `montarPerfil`, `montarDetalhe` |
| `application` | Casos de uso | `CarregarQuiz`, `CalcularResultado`, `prepararTentativa`, `embaralhar` |
| `infrastructure` | Acesso aos dados | `QuizRepository`, `QuizRepositoryJson` |
| `presentation` | Interface | páginas, componentes, estilos e imagens |
| `data` | Conteúdo | `perfil.json`, `referencia.json`, `situacoe.json` |

`App.tsx` monta as dependências e decide qual tela exibir.

## Entidades

```mermaid
classDiagram
    Quiz --> Personalidade : perfis
    Quiz --> Situacao : situacoes
    Situacao --> Opcao : opcoes
    Personalidade --> Detalhe : detalhes
    Detalhe --> TrechoDetalhe : trechos
    TrechoDetalhe --> Referencia : opcional
    Referencia --> Obra : obras
    Tentativa --> Quiz
```

## Fluxo de dados

```mermaid
sequenceDiagram
    participant App
    participant Carregar as CarregarQuiz
    participant Repo as QuizRepositoryJson
    participant Prep as prepararTentativa
    participant Calc as CalcularResultado
    App->>Carregar: executar()
    Carregar->>Repo: obterQuiz()
    Repo-->>App: Quiz
    App->>Prep: Quiz
    Prep-->>App: Tentativa embaralhada
    App->>App: responder, avançar, voltar
    App->>Calc: perfis, situações, opções escolhidas
    Calc-->>App: ResultadoQuiz
```

## Decisões de projeto

- **`Tentativa` imutável:** cada operação devolve uma nova instância, o que protege as respostas durante a consulta.
- **Repositório por contrato:** para usar uma API ou banco de dados, implemente `QuizRepository` e troque a instância em `App.tsx`. O contrato atual é síncrono; uma API exigiria torná-lo assíncrono.
- **Navegação por estado:** não há rotas nem biblioteca de roteamento.
