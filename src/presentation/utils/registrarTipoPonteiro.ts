/**
 * Registra o tipo de ponteiro da primeira interação do usuário
 * (`touch`, `pen` ou `mouse`) em `data-ponteiro` no elemento raiz.
 *
 * O dispositivo não muda durante o uso, então basta observar o primeiro
 * `pointerdown` (o toque no botão de iniciar). Os estilos usam o atributo
 * para decidir o que exibir, sem depender das media queries `hover` e
 * `pointer`, que alguns navegadores móveis, como o Samsung Internet,
 * reportam de forma inconsistente.
 *
 * Interações por teclado não geram `pointerdown`, então nada é registrado.
 */
export function registrarTipoPonteiro(): void {
  document.addEventListener(
    "pointerdown",
    (evento) => {
      document.documentElement.dataset.ponteiro = evento.pointerType;
    },
    { once: true, capture: true },
  );
}
