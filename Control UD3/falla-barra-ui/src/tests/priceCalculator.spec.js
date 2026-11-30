import { describe, it, expect } from 'vitest';
import {
  parseValidPrice,
  calculateSubtotal,
  formatCurrency,
  canIncrement,
} from '../utils/priceCalculator.js';

describe('priceCalculator (Lógica pura sin UI)', () => {
  it('acepta precios con punto o coma decimal y redondea a 2 decimales', () => {
    expect(parseValidPrice('1,5')).toBe(1.5);
    expect(parseValidPrice('2.456')).toBe(2.46);
    expect(parseValidPrice(0)).toBe(0);
  });

  it('rechaza precios negativos, vacíos o texto no numérico', () => {
    expect(parseValidPrice(-5)).toBeNull();
    expect(parseValidPrice('')).toBeNull();
    expect(parseValidPrice('gratis')).toBeNull();
    expect(parseValidPrice(null)).toBeNull();
  });

  it('calcula subtotales exactos sin errores de coma flotante', () => {
    // En JS normal: 0.1 * 3 = 0.30000000000000004. Aquí debe dar 0.3 exacto.
    expect(calculateSubtotal(0.1, 3)).toBe(0.3);
    expect(calculateSubtotal('1,50', 4)).toBe(6);
    expect(calculateSubtotal(3.75, 0)).toBe(0);
  });

  it('formatea importes al estándar visual de barra en euros', () => {
    expect(formatCurrency(4.5)).toBe('4,50 €');
    expect(formatCurrency(0)).toBe('0,00 €');
  });

  it('controla correctamente el límite de stock al incrementar', () => {
    expect(canIncrement(2, 5)).toBe(true);
    expect(canIncrement(5, 5)).toBe(false);
    expect(canIncrement(99, null)).toBe(true);
  });
});