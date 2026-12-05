import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Padrões inventados (nunca de um código real; FR-048A). Cada linha tem 11 módulos; o canto superior esquerdo
 * (7x7) é o olho de posição e não entra aqui.
 */
const PATTERNS: readonly (readonly string[])[] = [
  [
    '00000001010',
    '00000000110',
    '00000001001',
    '00000000101',
    '00000001110',
    '00000000010',
    '00000001101',
    '10110101011',
    '01001011000',
    '11010010110',
    '00101101001',
  ],
  [
    '00000000101',
    '00000001001',
    '00000000110',
    '00000001011',
    '00000000100',
    '00000001010',
    '00000000111',
    '01101100101',
    '10010110010',
    '01101001101',
    '11010010010',
  ],
];

/**
 * Pedaço de QR para o fundo de "Por que o Faro": imita a etiqueta (módulos em ponto, olho arredondado), na cor
 * do texto do hospedeiro. Decorativo.
 */
@Component({
  selector: 'app-qr-piece',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <svg viewBox="0 0 11 11" fill="currentColor" aria-hidden="true" class="block size-full">
      <rect
        x="0.5"
        y="0.5"
        width="6"
        height="6"
        rx="2"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
      />
      <rect x="2" y="2" width="3" height="3" rx="1" />
      @for (dot of dots(); track dot.key) {
        <circle [attr.cx]="dot.x + 0.5" [attr.cy]="dot.y + 0.5" r="0.4" />
      }
    </svg>
  `,
})
export class QrPiece {
  readonly variant = input<0 | 1>(0);

  protected readonly dots = computed(() => {
    const rows = PATTERNS[this.variant()];
    const out: { key: string; x: number; y: number }[] = [];
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === '1') out.push({ key: `${x}-${y}`, x, y });
      });
    });
    return out;
  });
}
