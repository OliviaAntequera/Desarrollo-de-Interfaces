<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import {
  FilePlus,
  Save,
  Download,
  Undo2,
  Trash2,
  Eye,
  HelpCircle,
  ChevronDown,
  Check,
  CircleDot
} from 'lucide-vue-next'
import type { DensidadVista } from '../types/inventory'

const props = defineProps<{
  hasSelection: boolean
  canUndo: boolean
  isFormDirty: boolean
  densidad: DensidadVista
}>()

const emit = defineEmits<{
  (e: 'nuevo'): void
  (e: 'guardar'): void
  (e: 'exportar'): void
  (e: 'deshacer'): void
  (e: 'eliminar'): void
  (e: 'update:densidad', value: DensidadVista): void
  (e: 'abrirAyuda'): void
}>()

const menuAbierto = ref<'archivo' | 'edicion' | 'ver' | null>(null)

function toggleMenu(nombre: 'archivo' | 'edicion' | 'ver') {
  menuAbierto.value = menuAbierto.value === nombre ? null : nombre
}

function cerrarMenus() {
  menuAbierto.value = null
}

// Gestión global de atajos de teclado
function handleKeydown(e: KeyboardEvent) {
  const isMod = e.ctrlKey || e.metaKey

  if (e.key === 'Escape') {
    cerrarMenus()
    return
  }

  if (e.key === 'F1') {
    e.preventDefault()
    cerrarMenus()
    emit('abrirAyuda')
    return
  }

  if (isMod && e.key.toLowerCase() === 'n') {
    e.preventDefault()
    cerrarMenus()
    emit('nuevo')
  } else if (isMod && e.key.toLowerCase() === 's') {
    e.preventDefault()
    cerrarMenus()
    emit('guardar')
  } else if (isMod && e.key.toLowerCase() === 'z') {
    if (props.canUndo) {
      e.preventDefault()
      cerrarMenus()
      emit('deshacer')
    }
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <nav
    aria-label="Barra de menús de la aplicación"
    class="bg-white border-b border-slate-300 px-4 py-1.5 flex flex-wrap items-center gap-1 text-sm select-none relative z-30"
  >
    <!-- MENÚ ARCHIVO -->
    <div class="relative">
      <button
        type="button"
        @click="toggleMenu('archivo')"
        :aria-expanded="menuAbierto === 'archivo'"
        aria-haspopup="menu"
        class="px-3 py-2 rounded font-medium text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 min-h-[40px]"
      >
        <span><u>A</u>rchivo</span>
        <ChevronDown class="w-4 h-4 text-slate-600" aria-hidden="true" />
      </button>

      <div
        v-if="menuAbierto === 'archivo'"
        role="menu"
        class="absolute left-0 mt-1 w-72 bg-white border-2 border-slate-700 rounded-md shadow-lg py-1.5 z-40"
      >
        <button
          type="button"
          role="menuitem"
          @click="emit('nuevo'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-slate-100 text-slate-900"
        >
          <span class="inline-flex items-center gap-2">
            <FilePlus class="w-4 h-4 text-blue-800" aria-hidden="true" />
            Nuevo lote...
          </span>
          <kbd class="text-xs font-mono bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-700">Ctrl+N</kbd>
        </button>

        <button
          type="button"
          role="menuitem"
          :disabled="!isFormDirty"
          :title="!isFormDirty ? 'No hay cambios pendientes de guardar' : 'Guardar cambios del formulario'"
          @click="emit('guardar'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center justify-between disabled:bg-[#E3E6EA] disabled:text-[#5A5F66] disabled:cursor-not-allowed hover:bg-slate-100 text-slate-900"
        >
          <span class="inline-flex items-center gap-2">
            <Save class="w-4 h-4" aria-hidden="true" />
            Guardar cambios
          </span>
          <kbd class="text-xs font-mono bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-700">Ctrl+S</kbd>
        </button>

        <hr class="my-1.5 border-slate-300" />

        <button
          type="button"
          role="menuitem"
          @click="emit('exportar'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-slate-100 text-slate-900"
        >
          <span class="inline-flex items-center gap-2">
            <Download class="w-4 h-4 text-slate-700" aria-hidden="true" />
            Exportar inventario CSV...
          </span>
        </button>
      </div>
    </div>

    <!-- MENÚ EDICIÓN -->
    <div class="relative">
      <button
        type="button"
        @click="toggleMenu('edicion')"
        :aria-expanded="menuAbierto === 'edicion'"
        aria-haspopup="menu"
        class="px-3 py-2 rounded font-medium text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 min-h-[40px]"
      >
        <span><u>E</u>dición</span>
        <ChevronDown class="w-4 h-4 text-slate-600" aria-hidden="true" />
      </button>

      <div
        v-if="menuAbierto === 'edicion'"
        role="menu"
        class="absolute left-0 mt-1 w-80 bg-white border-2 border-slate-700 rounded-md shadow-lg py-1.5 z-40"
      >
        <button
          type="button"
          role="menuitem"
          :disabled="!canUndo"
          :title="!canUndo ? 'No hay acciones recientes para deshacer' : 'Revertir el último cambio realizado'"
          @click="emit('deshacer'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center justify-between disabled:bg-[#E3E6EA] disabled:text-[#5A5F66] disabled:cursor-not-allowed hover:bg-slate-100 text-slate-900"
        >
          <span class="inline-flex items-center gap-2">
            <Undo2 class="w-4 h-4" aria-hidden="true" />
            Deshacer último cambio
          </span>
          <kbd class="text-xs font-mono bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-700">Ctrl+Z</kbd>
        </button>

        <hr class="my-1.5 border-slate-300" />

        <!-- Desactivada en lugar de oculta con tooltip explicativo -->
        <button
          type="button"
          role="menuitem"
          :disabled="!hasSelection"
          :title="!hasSelection ? 'Selecciona primero un producto de la lista para poder eliminarlo' : 'Eliminar producto seleccionado'"
          @click="emit('eliminar'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center justify-between disabled:bg-[#E3E6EA] disabled:text-[#5A5F66] disabled:cursor-not-allowed hover:bg-red-50 text-red-800 font-medium"
        >
          <span class="inline-flex items-center gap-2">
            <Trash2 class="w-4 h-4" aria-hidden="true" />
            Eliminar producto...
          </span>
          <kbd class="text-xs font-mono bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded text-slate-700">Supr</kbd>
        </button>
      </div>
    </div>

    <!-- MENÚ VER -->
    <div class="relative">
      <button
        type="button"
        @click="toggleMenu('ver')"
        :aria-expanded="menuAbierto === 'ver'"
        aria-haspopup="menu"
        class="px-3 py-2 rounded font-medium text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 min-h-[40px]"
      >
        <span><u>V</u>er</span>
        <ChevronDown class="w-4 h-4 text-slate-600" aria-hidden="true" />
      </button>

      <div
        v-if="menuAbierto === 'ver'"
        role="menu"
        class="absolute left-0 mt-1 w-64 bg-white border-2 border-slate-700 rounded-md shadow-lg py-1.5 z-40"
      >
        <div class="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <Eye class="w-3.5 h-3.5" aria-hidden="true" />
          Densidad de interfaz
        </div>
        <button
          type="button"
          role="menuitemradio"
          :aria-checked="densidad === 'comoda'"
          @click="emit('update:densidad', 'comoda'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center gap-2.5 hover:bg-slate-100 text-slate-900"
        >
          <CircleDot v-if="densidad === 'comoda'" class="w-4 h-4 text-blue-800" aria-hidden="true" />
          <span v-else class="w-4 h-4 inline-block rounded-full border border-slate-500" aria-hidden="true"></span>
          <span>Vista cómoda (espaciada)</span>
        </button>
        <button
          type="button"
          role="menuitemradio"
          :aria-checked="densidad === 'compacta'"
          @click="emit('update:densidad', 'compacta'); cerrarMenus()"
          class="w-full px-3 py-2.5 text-left flex items-center gap-2.5 hover:bg-slate-100 text-slate-900"
        >
          <CircleDot v-if="densidad === 'compacta'" class="w-4 h-4 text-blue-800" aria-hidden="true" />
          <span v-else class="w-4 h-4 inline-block rounded-full border border-slate-500" aria-hidden="true"></span>
          <span>Vista compacta (alta densidad)</span>
        </button>
      </div>
    </div>

    <!-- MENÚ AYUDA -->
    <button
      type="button"
      @click="cerrarMenus(); emit('abrirAyuda')"
      class="px-3 py-2 rounded font-medium text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5 min-h-[40px] ml-auto"
    >
      <HelpCircle class="w-4 h-4 text-blue-800" aria-hidden="true" />
      <span>A<u>y</u>uda y atajos (F1)</span>
    </button>

    <!-- Backdrop invisible -->
    <div
      v-if="menuAbierto"
      @click="cerrarMenus"
      class="fixed inset-0 z-20"
      aria-hidden="true"
    ></div>
  </nav>
</template>