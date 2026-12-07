# Visão geral

O **Quiz Oráculo da Ética Publicitária** é um produto de divulgação científica do Observatório de Publicidade e Ética no Consumo (Opetic). Ele transforma conhecimentos sobre ética na atividade publicitária em uma experiência interativa de aprendizagem.

## Fluxo do participante

```mermaid
flowchart LR
    I[Tela inicial] -->|INICIAR| Q[13 situações]
    Q --> R[Resultado: uma carta]
    R -->|REFAZER O QUIZ| Q
    R -->|Por trás do Oráculo| F[Ficha técnica]
    F -->|VOLTAR AO RESULTADO| R
```

## Perfis

| Identificador | Carta | Característica |
|---|---|---|
| `ARCO_E_FLECHA` | Arco e Flecha | Execução |
| `ESPELHO` | Espelho | Autoconfiança |
| `BALANCA` | Balança | Equilíbrio |
| `ESPADA` | Espada | Justiça |

## Características técnicas

- Aplicação de página única, em React e TypeScript, gerada com Vite.
- Sem servidor de aplicação nem banco de dados: o conteúdo vem de arquivos JSON incluídos no build.
- As respostas ficam apenas na memória do navegador. Recarregar a página reinicia o quiz.

## Equipe

| Função | Integrantes |
|---|---|
| Coordenação Geral | Fábio Hansen |
| Concepção, Pesquisa, Fundamentação e Conteúdo | Emilly Ananda Monteiro Fontineli, Gabriella Daud Quaresma Peres, Jordan Castro Damasceno, Laysse de Nazaré Oliveira de Sousa, Fábio Hansen |
| Direção de Arte | Marcio de Oliveira Almeida Novelino |
| Ilustrações | Heitor Maués Rodrigues |
| Programação | Luiz Paulo Mesquita |
| Revisão e Validação | Gabriella Daud Quaresma Peres |
| Colaboração | Thaíssa Gabrielle Silva Caldas |

**Realização:** Opetic. **Apoio:** Oficina de Criação da UFPA, Faculdade de Comunicação da UFPA, UFPA e CNPq.
