<script setup lang="ts">
import { computed } from 'vue'
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-vue-next'

const props = defineProps<{
  stockActual: number
  stockMinimo: number
  unidadMedida: string
}>()

const estado = computed<'agotado' | 'bajo' | 'optimo'>(() => {
  if (props.stockActual <= 0) return 'agotado'
  if (props.stockActual < props.stockMinimo) return 'bajo'
  return 'optimo'
})
</script>

<template>
  <span
    v-if="estado === 'agotado'"
    class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-red-300"
  >
    <XCircle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Agotado (0 {{ unidadMedida }})</span>
  </span>

  <span
    v-else-if="estado === 'bajo'"
    class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] border border-amber-300"
  >
    <AlertTriangle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Stock bajo ({{ stockActual }}/{{ stockMinimo }} {{ unidadMedida }})</span>
  </span>

  <span
    v-else
    class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] border border-emerald-300"
  >
    <CheckCircle2 class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Óptimo ({{ stockActual }} {{ unidadMedida }})</span>
  </span>
</template>