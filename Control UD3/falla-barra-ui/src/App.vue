<script setup>
import { ref, computed } from 'vue';
import logo from './assets/logo.svg';
// Importar desde la librería en dist/
import {
  DrinkStepperCard,
  ShiftStatusBadge,
  formatCurrency,
} from '../dist/falla-barra-ui.es.js';

//  Estado de la barra
const menuItems = [
  { id: 'cerveza', name: 'Cerveza de barril (Quinto / Caña)', price: 1.5, stock: null, disabled: false },
  { id: 'bocadillo-lomo', name: 'Bocadillo de lomo con queso', price: 4.5, stock: 3, disabled: false },
  { id: 'bocadillo-blanc', name: 'Bocadillo Blanco y Negro', price: 4.8, stock: 5, disabled: false },
  { id: 'refresco', name: 'Refresco / Agua mineral', price: 1.8, stock: null, disabled: false },
  { id: 'cassalla', name: 'Chupito de Cassalla', price: 1.2, stock: 12, disabled: false },
  { id: 'coca-llanda', name: 'Ración Coca de Llanda + Café', price: 2.35, stock: 4, disabled: false },
  { id: 'hamburguesa', name: 'Hamburguesa completa', price: 5.5, stock: 2, disabled: false },
  { id: 'cubata', name: 'Combinado (Agotado)', price: 6.0, stock: 0, disabled: true },
];

// Guardamos los subtotales que nos van enviando los eventos personalizados de cada tarjeta
const orderTotals = ref({});
const cardRefs = ref([]);
const lastEventLog = ref('Pulsa + en cualquier producto para iniciar una comanda');

function handleConsumptionChanged(payload) {
  orderTotals.value[payload.productName] = payload.subtotal;
  lastEventLog.value = `Evento recibido -> ${payload.productName}: ${payload.quantity} uds. (${formatCurrency(payload.subtotal)})`;
}

// Suma total de la comanda calculada en céntimos enteros
const grandTotal = computed(() => {
  const totalCents = Object.values(orderTotals.value).reduce(
    (acc, val) => acc + Math.round(val * 100),
    0
  );
  return totalCents / 100;
});

function resetAllOrder() {
  // Invocamos el método público reset() expuesto por cada componente
  cardRefs.value.forEach((card) => card?.reset());
  orderTotals.value = {};
  lastEventLog.value = 'Comanda reiniciada mediante método público reset()';
}

// Estado de turnos de falleros encargados de barra (mock de datos)
const staffShifts = ref([
  { id: 1, name: 'Marc Soler', role: 'Tirador cerveza', state: 'EN_TURNO' },
  { id: 2, name: 'Laura Vila', role: 'Caja y tickets', state: 'EN_TURNO' },
  { id: 3, name: 'Pau Ferrer', role: 'Plancha / Bocadillos', state: 'DESCANSO' },
  { id: 4, name: 'Clara Martí', role: 'Reposición barra', state: 'LIBRE' },
  { id: 5, name: 'Jordi Navarro', role: 'Cafés y chupitos', state: 'EN_TURNO' },
  { id: 6, name: 'Núria Blanch', role: 'Apoyo terraza', state: 'DESCANSO' },
]);

function handleShiftCycle(member, nextState) {
  member.state = nextState;
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-800">
    <!-- Cabecera -->
    <header class="bg-slate-900 text-white shadow-md">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div class="flex items-center gap-3">
          <img :src="logo" alt="Logo del casal fallero" class="h-12 w-12 shrink-0 object-contain" />
          <div>
            <span class="text-xl font-semibold uppercase tracking-wider text-green-400">
              Casal Fallero
            </span>
            <h1 class="text-xl font-bold">Barra y Turnos</h1>
          </div>
        </div>
        <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300 border border-slate-700">
          falla-barra-ui v1.0.0
        </span>
      </div>
    </header>

    <main class="mx-auto grid max-w-5xl gap-8 px-6 py-8 lg:grid-cols-3">
      <!-- Consumiciones -->
      <section class="lg:col-span-2 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-800">Consumiciones en barra</h2>
          <button
            type="button"
            class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
            @click="resetAllOrder"
          >
            Reiniciar
          </button>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <DrinkStepperCard
            v-for="item in menuItems"
            :key="item.id"
            ref="cardRefs"
            :product-name="item.name"
            :unit-price="item.price"
            :max-stock="item.stock"
            :disabled="item.disabled"
            @consumption-changed="handleConsumptionChanged"
          />
        </div>

        <!-- Resumen de caja y consola de eventos -->
        <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p class="text-sm text-slate-500">Total comanda actual</p>
              <p class="text-3xl font-extrabold text-slate-900">
                {{ formatCurrency(grandTotal) }}
              </p>
            </div>
            <button
              type="button"
              :disabled="grandTotal === 0"
              class="rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
              @click="resetAllOrder"
            >
              Cobrar
            </button>
          </div>

          <!-- Visor didáctico del evento personalizado emitido -->
          <div class="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <span class="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
            <code class="font-mono">{{ lastEventLog }}</code>
          </div>
        </div>
      </section>

      <!-- Turnos del personal -->
      <aside class="space-y-4">
        <div>
          <h2 class="text-lg font-bold text-slate-800">Turnos en barra</h2>
          <p class="text-xs text-slate-500">
            Pulsa sobre cualquier etiqueta para rotar el estado del turno.
          </p>
        </div>

        <div class="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div
            v-for="member in staffShifts"
            :key="member.id"
            class="flex items-center justify-between p-4"
          >
            <div>
              <p class="text-sm font-bold text-slate-800">{{ member.name }}</p>
              <p class="text-xs text-slate-500">{{ member.role }}</p>
            </div>

            <ShiftStatusBadge
              :state="member.state"
              :interactive="true"
              @state-cycle-requested="(next) => handleShiftCycle(member, next)"
            />
          </div>
        </div>
      </aside>
    </main>
  </div>
</template>