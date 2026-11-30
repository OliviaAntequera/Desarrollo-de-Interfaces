<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { AlertTriangle, Trash2, X } from 'lucide-vue-next'
import type { ProductoInventario } from '../types/inventory'

const props = defineProps<{
  producto: ProductoInventario | null
}>()

const emit = defineEmits<{
  (e: 'confirmar'): void
  (e: 'cancelar'): void
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.producto) {
    emit('cancelar')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    v-if="producto"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-delete-title"
    aria-describedby="modal-delete-desc"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
  >
    <div class="bg-white border-2 border-slate-800 rounded-lg max-w-md w-full p-6 shadow-xl">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5 text-[#B91C1C]">
          <AlertTriangle class="w-6 h-6 shrink-0" aria-hidden="true" />
          <h3 id="modal-delete-title" class="text-lg font-bold text-slate-900">
            ¿Eliminar producto del inventario?
          </h3>
        </div>
        <button
          type="button"
          @click="emit('cancelar')"
          aria-label="Cerrar ventana de confirmación"
          class="p-1.5 rounded hover:bg-slate-100 text-slate-700"
        >
          <X class="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div id="modal-delete-desc" class="mt-3 space-y-2 text-sm text-slate-700">
        <p>
          Vas a eliminar permanentemente la referencia:
          <strong class="block text-base text-slate-900 mt-1">{{ producto.nombre }} ({{ producto.id }})</strong>
        </p>
        <p class="bg-red-50 border border-red-200 text-[#B91C1C] p-2.5 rounded text-xs font-medium">
          Consecuencia: Se perderá su historial de stock actual ({{ producto.stockActual }} {{ producto.unidadMedida }}) y dejará de estar disponible en el TPV de la barra.
        </p>
      </div>

      <div class="mt-6 flex items-center justify-end gap-3">
        <button type="button" @click="emit('cancelar')" class="btn-secondary text-sm">
          Cancelar (Esc)
        </button>
        <button type="button" @click="emit('confirmar')" class="btn-danger text-sm">
          <Trash2 class="w-4 h-4" aria-hidden="true" />
          <span>Eliminar definitivamente</span>
        </button>
      </div>
    </div>
  </div>
</template>