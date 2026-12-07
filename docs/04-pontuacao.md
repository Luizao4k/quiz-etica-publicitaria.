# Pontuação e desempate

Implementação: `src/application/use_cases/CalcularResultado.ts`.

## Pesos

Cada resposta soma 1 ponto ao `perfilAlvo` da alternativa, exceto:

| Situações | Perfis que recebem 2 pontos |
|---|---|
| `s1`, `s3` | Arco e Flecha |
| `s6`, `s8`, `s13` | Espelho e Espada |

## Desempate

| Perfis empatados | Resultado |
|---|---|
| Arco e Flecha + Espelho | Arco e Flecha |
| Arco e Flecha + Balança | Balança |
| Arco e Flecha + Espada | Arco e Flecha |
| Espelho + Balança | Espelho |
| Espelho + Espada | **Balança** (fora do empate) |
| Balança + Espada | Espada |
| Arco e Flecha + Espelho + Balança | Balança |
| Arco e Flecha + Espelho + Espada | **Balança** (fora do empate) |
| Arco e Flecha + Balança + Espada | Balança |
| Espelho + Balança + Espada | Espada |
| Os quatro perfis | Balança |

## Distribuição dos resultados

Cálculo exato das 67.108.864 (4¹³) combinações, com as regras acima e todas as alternativas igualmente prováveis:

| Perfil | Probabilidade |
|---|---|
| Espada | 27,68% |
| Espelho | 26,89% |
| Arco e Flecha | 25,83% |
| Balança | 19,60% |

Há empate em 19,11% das combinações; em 4,15% do total o resultado é um perfil fora do empate. Esses números não preveem o comportamento de participantes reais.

## Ao mudar as regras

1. Altere `PERFIS_PONDERADOS` ou `REGRAS_DESEMPATE` em `CalcularResultado.ts`.
2. Atualize `tests/configuracao_quiz.py` com os mesmos valores.
3. Ajuste `CalcularResultado.test.ts`, rode os testes e atualize este documento.
