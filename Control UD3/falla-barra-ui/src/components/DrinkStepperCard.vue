<script setup>
import { ref, computed, watch } from 'vue';
import {
  parseValidPrice,
  calculateSubtotal,
  formatCurrency,
  canIncrement,
} from '../utils/priceCalculator.js';

// 1. PROPIEDADES DE DISEÑO (configurables desde fuera, Ap. 2.1)
const props = defineProps({
  productName: {
    type: String,
    required: true,
  },
  unitPrice: {
    type: [Number, String],
    required: true,
    validator: (value) => parseValidPrice(value) !== null,
  },
  maxStock: {
    type: Number,
    default: null,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

// 2. EVENTO PERSONALIZADO (desacoplamiento, Ap. 3.1)
const emit = defineEmits(['consumption-changed']);

// 3. ESTADO INTERNO PROTEGIDO (variables privadas, Ap. 2)
const quantity = ref(0);
const warningMessage = ref('');

// 4. PROPIEDADES CALCULADAS (solo lectura hacia fuera)
const normalizedPrice = computed(() => parseValidPrice(props.unitPrice) ?? 0);
const subtotal = computed(() => calculateSubtotal(normalizedPrice.value, quantity.value));
const formattedUnitPrice = computed(() => formatCurrency(normalizedPrice.value));
const formattedSubtotal = computed(() => formatCurrency(subtotal.value));

const isDecrementDisabled = computed(() => props.disabled || quantity.value <= 0);
const isIncrementDisabled = computed(
  () => props.disabled || !canIncrement(quantity.value, props.maxStock)
);

// Si el padre reduce el maxStock dinámicamente, ajustamos para mantener coherencia
watch(
  () => props.maxStock,
  (newMax) => {
    if (newMax !== null && quantity.value > newMax) {
      quantity.value = Math.max(0, newMax);
      notifyChange();
    }
  }
);

function notifyChange() {
  emit('consumption-changed', {
    productName: props.productName,
    quantity: quantity.value,
    subtotal: subtotal.value,
  });
}

// 5. MÉTODOS DE CONTROL PÚBLICOS (Ap. 2.2)
function increment() {
  if (props.disabled) return;

  if (!canIncrement(quantity.value, props.maxStock)) {
    warningMessage.value = `Stock máximo alcanzado (${props.maxStock} uds.)`;
    return;
  }

  quantity.value += 1;
  warningMessage.value =
    props.maxStock !== null && quantity.value === props.maxStock
      ? `Última unidad disponible (${props.maxStock} uds.)`
      : '';
  notifyChange();
}

function decrement() {
  if (props.disabled || quantity.value <= 0) return;

  quantity.value -= 1;
  warningMessage.value = '';
  notifyChange();
}

function reset() {
  const hadItems = quantity.value !== 0;
  quantity.value = 0;
  warningMessage.value = '';
  if (hadItems) {
    notifyChange();
  }
}

// Exponemos solo la API controlada (equivalente a ReadOnlyWrapper + métodos públicos)
defineExpose({
  reset,
  increment,
  decrement,
  getQuantity: () => quantity.value,
  getSubtotal: () => subtotal.value,
});
</script>

<template>
  <article
    class="drink-card"
    :class="{
      'drink-card--active': quantity > 0,
      'drink-card--disabled': disabled,
      'drink-card--warning': warningMessage !== '',
    }"
    :aria-label="`Consumición ${productName}, precio ${formattedUnitPrice}`"
  >
    <div class="flex items-start justify-between gap-2">
      <div>
        <h3 class="text-base font-bold text-slate-800">{{ productName }}</h3>
        <p class="text-sm text-slate-500">{{ formattedUnitPrice }} / ud.</p>
      </div>
      <span
        data-testid="subtotal-display"
        class="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800"
      >
        {{ formattedSubtotal }}
      </span>
    </div>

    <div class="mt-4 flex items-center justify-between">
      <div class="flex items-center gap-3" role="group" :aria-label="`Cantidad de ${productName}`">
        <button
          type="button"
          data-testid="btn-decrement"
          class="stepper-btn"
          :disabled="isDecrementDisabled"
          :aria-label="`Quitar una unidad de ${productName}`"
          @click="decrement"
        >
          −
        </button>

        <span
          data-testid="quantity-display"
          class="min-w-[2rem] text-center text-lg font-bold text-slate-900"
          aria-live="polite"
        >
          {{ quantity }}
        </span>

        <button
          type="button"
          data-testid="btn-increment"
          class="stepper-btn stepper-btn--primary"
          :disabled="isIncrementDisabled"
          :aria-label="`Añadir una unidad de ${productName}`"
          @click="increment"
        >
          +
        </button>
      </div>

      <button
        v-if="quantity > 0 && !disabled"
        type="button"
        data-testid="btn-reset"
        class="text-xs font-medium text-slate-500 underline hover:text-rose-600"
        @click="reset"
      >
        Limpiar
      </button>
    </div>

    <!-- Mensaje de aviso accesible (solo se renderiza cuando existe, sin dejar huecos) -->
    <p
      v-if="warningMessage"
      data-testid="warning-message"
      role="alert"
      class="mt-2.5 rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-800 border border-green-200"
    >
      {{ warningMessage }}
    </p>
  </article>
</template>

<style scoped>
@reference "tailwindcss";

.drink-card {
  @apply rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all;
}

.drink-card--active {
  @apply border-green-500 ring-2 ring-green-500/20;
}

.drink-card--warning {
  @apply border-green-400 bg-green-50/30;
}

.drink-card--disabled {
  @apply opacity-60 bg-slate-50 cursor-not-allowed;
}

.stepper-btn {
  @apply flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-lg font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40;
}

.stepper-btn--primary {
  @apply border-green-700 bg-green-600 text-white hover:bg-green-500;
}
</style>