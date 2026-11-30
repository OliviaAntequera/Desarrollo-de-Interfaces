<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { Keyboard, X } from 'lucide-vue-next'

const props = defineProps<{
  abierto: boolean
}>()

const emit = defineEmits<{
  (e: 'cerrar'): void
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.abierto) {
    emit('cerrar')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    v-if="abierto"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-help-title"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
  >
    <div class="bg-white border-2 border-slate-800 rounded-lg max-w-lg w-full p-6 shadow-xl">
      <div class="flex items-center justify-between border-b border-slate-200 pb-3">
        <div class="flex items-center gap-2">
          <Keyboard class="w-5 h-5 text-[#0D47A1]" aria-hidden="true" />
          <h3 id="modal-help-title" class="text-lg font-bold text-slate-900">
            Atajos de teclado y guía de accesibilidad
          </h3>
        </div>
        <button
          type="button"
          @click="emit('cerrar')"
          aria-label="Cerrar guía de ayuda"
          class="p-1.5 rounded hover:bg-slate-100 text-slate-700"
        >
          <X class="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div class="mt-4 space-y-3 text-sm text-slate-700">
        <p>Esta interfaz cumple las pautas <strong>WCAG 2.2 AA</strong> e <strong>ISO 9241</strong> para operación completa sin ratón:</p>
        <ul class="divide-y divide-slate-200 border border-slate-300 rounded-md">
          <li class="px-3 py-2 flex justify-between">
            <span>Preparar nuevo lote en formulario</span>
            <kbd class="font-mono text-xs bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">Ctrl + N</kbd>
          </li>
          <li class="px-3 py-2 flex justify-between">
            <span>Validar y guardar lote actual</span>
            <kbd class="font-mono text-xs bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">Ctrl + S</kbd>
          </li>
          <li class="px-3 py-2 flex justify-between">
            <span>Deshacer último cambio reversible</span>
            <kbd class="font-mono text-xs bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">Ctrl + Z</kbd>
          </li>
          <li class="px-3 py-2 flex justify-between">
            <span>Navegar entre controles / Seleccionar fila</span>
            <kbd class="font-mono text-xs bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">Tab / Enter</kbd>
          </li>
          <li class="px-3 py-2 flex justify-between">
            <span>Cerrar diálogos o menús desplegados</span>
            <kbd class="font-mono text-xs bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">Esc</kbd>
          </li>
        </ul>
      </div>

      <div class="mt-5 flex justify-end">
        <button type="button" @click="emit('cerrar')" class="btn-primary text-sm">
          Entendido
        </button>
      </div>
    </div>
  </div>
</template>