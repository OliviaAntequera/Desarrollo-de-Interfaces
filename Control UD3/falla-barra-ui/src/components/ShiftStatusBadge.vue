<script setup>
import { computed } from 'vue';

const SHIFT_CONFIG = {
  LIBRE: {
    label: 'Libre',
    cssClass: 'shift-free',
    dotClass: 'bg-emerald-500',
    accessibleText: 'Estado del fallero: Libre fuera de turno',
  },
  EN_TURNO: {
    label: 'En turno',
    cssClass: 'shift-active',
    dotClass: 'bg-amber-500',
    accessibleText: 'Estado del fallero: En turno activo en barra',
  },
  DESCANSO: {
    label: 'Descanso',
    cssClass: 'shift-break',
    dotClass: 'bg-sky-500',
    accessibleText: 'Estado del fallero: En descanso temporal',
  },
};

const VALID_STATES = Object.keys(SHIFT_CONFIG);

// Propiedad de diseño validada: solo admite los 3 estados oficiales
const props = defineProps({
  state: {
    type: String,
    default: 'LIBRE',
    validator: (value) => ['LIBRE', 'EN_TURNO', 'DESCANSO'].includes(value),
  },
  interactive: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['state-cycle-requested']);

// Único punto de verdad derivado: texto, clase CSS y accesibilidad siempre sincronizados
const currentConfig = computed(() => SHIFT_CONFIG[props.state] ?? SHIFT_CONFIG.LIBRE);

function handleClick() {
  if (!props.interactive) return;
  const currentIndex = VALID_STATES.indexOf(props.state);
  const nextState = VALID_STATES[(currentIndex + 1) % VALID_STATES.length];
  emit('state-cycle-requested', nextState);
}
</script>

<template>
  <component
    :is="interactive ? 'button' : 'span'"
    :type="interactive ? 'button' : undefined"
    data-testid="shift-badge"
    role="status"
    class="shift-badge"
    :class="[currentConfig.cssClass, { 'shift-badge--interactive': interactive }]"
    :aria-label="currentConfig.accessibleText"
    @click="handleClick"
  >
    <span class="h-2 w-2 rounded-full" :class="currentConfig.dotClass" aria-hidden="true"></span>
    <span>{{ currentConfig.label }}</span>
  </component>
</template>

<style scoped>
@reference "tailwindcss";

.shift-badge {
  @apply inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition-all;
}

.shift-badge--interactive {
  @apply cursor-pointer hover:brightness-95 active:scale-95;
}

.shift-free {
  @apply border-emerald-300 bg-emerald-50 text-emerald-800;
}

.shift-active {
  @apply border-amber-300 bg-amber-50 text-amber-900;
}

.shift-break {
  @apply border-sky-300 bg-sky-50 text-sky-800;
}
</style>