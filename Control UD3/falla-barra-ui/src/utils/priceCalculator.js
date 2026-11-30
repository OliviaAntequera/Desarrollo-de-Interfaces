/**
 * Normaliza y valida un precio unitario admitiendo coma o punto decimal.
 * Devuelve el precio redondeado a 2 decimales, o null si no es válido.
 *
 * @param {number|string} rawPrice - Precio de entrada (ej. 1.5, "1,50")
 * @returns {number|null} Precio válido con 2 decimales o null si es inválido
 */
export function parseValidPrice(rawPrice) {
  if (rawPrice === null || rawPrice === undefined || rawPrice === '') {
    return null;
  }

  const normalized =
    typeof rawPrice === 'string'
      ? Number(rawPrice.trim().replace(',', '.'))
      : Number(rawPrice);

  if (!Number.isFinite(normalized) || normalized < 0) {
    return null;
  }

  // Redondeo a 2 decimales
  return Math.round((normalized + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula el subtotal exacto operando en céntimos enteros para evitar
 * errores de coma flotante binaria (ej. 0.1 + 0.2 !== 0.3).
 *
 * @param {number|string} unitPrice - Precio unitario
 * @param {number} quantity - Cantidad de unidades (entero >= 0)
 * @returns {number} Subtotal exacto con 2 decimales
 */
export function calculateSubtotal(unitPrice, quantity) {
  const validPrice = parseValidPrice(unitPrice);
  if (validPrice === null || !Number.isInteger(quantity) || quantity < 0) {
    return 0;
  }

  const priceInCents = Math.round(validPrice * 100);
  const totalCents = priceInCents * quantity;
  return totalCents / 100;
}

/**
 * Formatea un importe numérico al formato de moneda español.
 *
 * @param {number} amount - Importe numérico
 * @returns {string} Importe formateado
 */
export function formatCurrency(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `${safeAmount.toFixed(2).replace('.', ',')} €`;
}

/**
 * Comprueba si se puede incrementar una unidad respetando el stock máximo.
 *
 * @param {number} currentQuantity - Cantidad actual seleccionada
 * @param {number|null} maxStock - Límite máximo de stock (null o Infinity si no hay límite)
 * @returns {boolean} true si se permite añadir una unidad más
 */
export function canIncrement(currentQuantity, maxStock = null) {
  if (maxStock === null || maxStock === undefined) {
    return true;
  }
  return currentQuantity < maxStock;
}