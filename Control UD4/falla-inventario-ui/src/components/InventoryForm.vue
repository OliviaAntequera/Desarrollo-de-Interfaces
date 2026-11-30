<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import {
  Save,
  RotateCcw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info
} from 'lucide-vue-next'
import type {
  ProductoInventario,
  CategoriaProducto,
  PrioridadReposicion,
  EstadoFormulario
} from '../types/inventory'
import { PROVEEDORES_FALLA } from '../data/mockInventory'

const props = defineProps<{
  productoSeleccionado: ProductoInventario | null
}>()

const emit = defineEmits<{
  (e: 'guardar', producto: ProductoInventario, esNuevo: boolean): void
  (e: 'cancelar'): void
  (e: 'solicitarEliminar', producto: ProductoInventario): void
  (e: 'dirtyChange', isDirty: boolean): void
}>()

const hoyISO: string = new Date().toISOString().split('T')[0] ?? ''
const proveedorPorDefecto: string = PROVEEDORES_FALLA[0] ?? 'Distribuciones Levante S.L.'

// Estado del formulario
const estadoFormulario = ref<EstadoFormulario>('EDITANDO')
const nombre = ref<string>('')
const categoria = ref<CategoriaProducto>('Bebidas')
const proveedor = ref<string>(proveedorPorDefecto)
const stockActual = ref<number>(0)
const stockMinimo = ref<number>(5)
const unidadMedida = ref<string>('cajas')
const prioridad = ref<PrioridadReposicion>('Normal')
const fechaCaducidad = ref<string>('2027-06-30')
const disponibleEnBarra = ref<boolean>(true)
const notas = ref<string>('')
const isDirty = ref<boolean>(false)

// Errores por campo
const errores = ref<{
  nombre?: string
  stockActual?: string
  unidadMedida?: string
  fechaCaducidad?: string
}>({})

const esEdicion = computed(() => props.productoSeleccionado !== null)

// Cargar datos cuando cambia la selección
watch(
  () => props.productoSeleccionado,
  (prod) => {
    errores.value = {}
    estadoFormulario.value = 'EDITANDO'
    if (prod) {
      nombre.value = prod.nombre
      categoria.value = prod.categoria
      proveedor.value = prod.proveedor
      stockActual.value = prod.stockActual
      stockMinimo.value = prod.stockMinimo
      unidadMedida.value = prod.unidadMedida
      prioridad.value = prod.prioridad
      fechaCaducidad.value = prod.fechaCaducidad
      disponibleEnBarra.value = prod.disponibleEnBarra
      notas.value = prod.notas ?? ''
    } else {
      nombre.value = ''
      categoria.value = 'Bebidas'
      proveedor.value = proveedorPorDefecto
      stockActual.value = 1
      stockMinimo.value = 5
      unidadMedida.value = 'cajas'
      prioridad.value = 'Normal'
      fechaCaducidad.value = '2027-06-30'
      disponibleEnBarra.value = true
      notas.value = ''
    }
    isDirty.value = false
    emit('dirtyChange', false)
  },
  { immediate: true }
)

function marcarModificado() {
  if (!isDirty.value) {
    isDirty.value = true
    emit('dirtyChange', true)
  }
  if (estadoFormulario.value === 'GUARDADO' || estadoFormulario.value === 'ERROR') {
    estadoFormulario.value = 'EDITANDO'
  }
}

// Prevención de errores: evitar letras o signos negativos en teclado
function prevenirCaracteresInvalidos(e: KeyboardEvent) {
  if (['e', 'E', '+', '-', '.', ','].includes(e.key)) {
    e.preventDefault()
  }
}

function validarFormulario(): boolean {
  estadoFormulario.value = 'VALIDANDO'
  const nuevosErrores: typeof errores.value = {}

  if (!nombre.value.trim() || nombre.value.trim().length < 3) {
    nuevosErrores.nombre = 'Introduce un nombre descriptivo de al menos 3 caracteres (ej. "Cerveza Barril 30L").'
  }

  if (Number.isNaN(stockActual.value) || stockActual.value < 0) {
    nuevosErrores.stockActual = 'El stock actual no puede ser negativo; indica 0 si está agotado.'
  }

  if (!unidadMedida.value.trim()) {
    nuevosErrores.unidadMedida = 'Indica la unidad de medida (ej. cajas, barriles, sacos).'
  }

  if (!fechaCaducidad.value) {
    nuevosErrores.fechaCaducidad = 'Selecciona una fecha de caducidad o revisión válida.'
  } else if (hoyISO && fechaCaducidad.value < hoyISO) {
    nuevosErrores.fechaCaducidad = `La fecha de caducidad no puede ser anterior a hoy (${hoyISO}).`
  }

  errores.value = nuevosErrores
  return Object.keys(nuevosErrores).length === 0
}

// Secuencia de control centralizada
async function procesarGuardado() {
  if (!validarFormulario()) {
    estadoFormulario.value = 'ERROR'
    return
  }

  estadoFormulario.value = 'GUARDANDO'

  // Latencia simulada para mostrar feedback progresivo y evitar doble envío
  await new Promise((resolve) => setTimeout(resolve, 450))

  const datosProducto: ProductoInventario = {
    id: props.productoSeleccionado ? props.productoSeleccionado.id : `PRD-${Date.now().toString().slice(-4)}`,
    nombre: nombre.value.trim(),
    categoria: categoria.value,
    proveedor: proveedor.value,
    stockActual: Number(stockActual.value),
    stockMinimo: Number(stockMinimo.value),
    unidadMedida: unidadMedida.value.trim(),
    prioridad: prioridad.value,
    fechaCaducidad: fechaCaducidad.value,
    disponibleEnBarra: disponibleEnBarra.value,
    notas: notas.value.trim()
  }

  estadoFormulario.value = 'GUARDADO'
  isDirty.value = false
  emit('dirtyChange', false)
  emit('guardar', datosProducto, !esEdicion.value)
}

const mensajeBarraEstado = computed(() => {
  switch (estadoFormulario.value) {
    case 'EDITANDO':
      return 'Complete los campos obligatorios marcados con *'
    case 'VALIDANDO':
      return 'Validando datos del lote...'
    case 'GUARDANDO':
      return 'Guardando cambios en el inventario...'
    case 'GUARDADO':
      return 'Lote guardado correctamente en el inventario'
    case 'ERROR':
      return 'Revise los campos marcados antes de guardar'
  }
})

defineExpose({ procesarGuardado })
</script>

<template>
  <section aria-labelledby="heading-formulario" class="bg-white border border-slate-300 rounded-lg shadow-sm p-5">
    <div class="border-b border-slate-300 pb-3 mb-4 flex items-center justify-between gap-2">
      <div>
        <h2 id="heading-formulario" class="text-lg font-bold text-slate-900">
          {{ esEdicion ? 'Editar referencia de inventario' : 'Registrar nuevo lote en barra' }}
        </h2>
        <p class="text-xs text-slate-600">
          {{ esEdicion ? `Código interno: ${productoSeleccionado?.id}` : 'Alta rápida con validación preventiva' }}
        </p>
      </div>

      <!-- Acción destructiva separada de la principal -->
      <button
        v-if="esEdicion && productoSeleccionado"
        type="button"
        @click="emit('solicitarEliminar', productoSeleccionado)"
        class="btn-danger text-xs px-3 py-1.5 min-h-[38px]"
        title="Eliminar este producto del inventario"
      >
        <Trash2 class="w-4 h-4" aria-hidden="true" />
        <span>Eliminar...</span>
      </button>
    </div>

    <!-- Barra de estado centralizada -->
    <div
      role="status"
      aria-live="polite"
      :class="[
        'mb-4 px-3.5 py-2.5 rounded-md border text-sm font-medium flex items-center gap-2',
        estadoFormulario === 'ERROR'
          ? 'bg-[#FEF2F2] text-[#B91C1C] border-red-300'
          : estadoFormulario === 'GUARDADO'
            ? 'bg-[#D1FAE5] text-[#065F46] border-emerald-300'
            : 'bg-slate-100 text-slate-800 border-slate-300'
      ]"
    >
      <AlertCircle v-if="estadoFormulario === 'ERROR'" class="w-4 h-4 shrink-0" aria-hidden="true" />
      <CheckCircle2 v-else-if="estadoFormulario === 'GUARDADO'" class="w-4 h-4 shrink-0" aria-hidden="true" />
      <Loader2 v-else-if="estadoFormulario === 'GUARDANDO'" class="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
      <Info v-else class="w-4 h-4 shrink-0 text-blue-800" aria-hidden="true" />
      <span>{{ mensajeBarraEstado }}</span>
    </div>

    <form @submit.prevent="procesarGuardado" novalidate class="space-y-4">

      <!-- Nombre -->
      <div>
        <label for="prod-nombre" class="block text-sm font-bold text-slate-900 mb-1">
          Nombre del producto <span class="text-[#B91C1C]" aria-hidden="true">*</span>
        </label>

        <input
          id="prod-nombre"
          v-model="nombre"
          @input="marcarModificado"
          type="text"
          required
          :aria-invalid="Boolean(errores.nombre)"
          :aria-describedby="errores.nombre ? 'error-prod-nombre' : 'ayuda-prod-nombre'"
          placeholder="Ej. Cerveza Sin Alcohol (Caja 24)"
          class="w-full px-3 py-2 bg-white border-2 rounded-md text-slate-900 text-sm min-h-[42px]"
          :class="errores.nombre ? 'border-[#B91C1C]' : 'border-slate-400'"
        />

        <p v-if="errores.nombre" id="error-prod-nombre" role="alert" class="mt-1 text-xs font-bold text-[#B91C1C] flex items-center gap-1">
          <AlertCircle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{{ errores.nombre }}</span>
        </p>

        <p v-else id="ayuda-prod-nombre" class="mt-1 text-xs text-slate-600">
          Incluye formato o capacidad para evitar confusiones en el turno de barra.
        </p>
      </div>

      <!-- Categoría y Proveedor -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="prod-categoria" class="block text-sm font-bold text-slate-900 mb-1">
            Categoría <span class="text-[#B91C1C]" aria-hidden="true">*</span>
          </label>

          <select
            id="prod-categoria"
            v-model="categoria"
            @change="marcarModificado"
            class="w-full px-3 py-2 bg-white border-2 border-slate-400 rounded-md text-slate-900 text-sm min-h-[42px]"
          >
            <option value="Bebidas">Bebidas</option>
            <option value="Alimentación">Alimentación</option>
            <option value="Menaje">Menaje</option>
            <option value="Hielo y Gases">Hielo y Gases</option>
          </select>
        </div>

        <div>
          <label for="prod-proveedor" class="block text-sm font-bold text-slate-900 mb-1">
            Proveedor habitual <span class="text-[#B91C1C]" aria-hidden="true">*</span>
          </label>

          <select
            id="prod-proveedor"
            v-model="proveedor"
            @change="marcarModificado"
            class="w-full px-3 py-2 bg-white border-2 border-slate-400 rounded-md text-slate-900 text-sm min-h-[42px]"
          >
            <option v-for="prov in PROVEEDORES_FALLA" :key="prov" :value="prov">
              {{ prov }}
            </option>
          </select>
        </div>
      </div>

      <!-- Stock Actual y Unidad de medida -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="prod-stock" class="block text-sm font-bold text-slate-900 mb-1">
            Stock actual <span class="text-[#B91C1C]" aria-hidden="true">*</span>
          </label>

          <input
            id="prod-stock"
            v-model.number="stockActual"
            @input="marcarModificado"
            @keydown="prevenirCaracteresInvalidos"
            type="number"
            min="0"
            step="1"
            required
            :aria-invalid="Boolean(errores.stockActual)"
            :aria-describedby="errores.stockActual ? 'error-prod-stock' : undefined"
            class="w-full px-3 py-2 bg-white border-2 rounded-md text-slate-900 text-sm min-h-[42px]"
            :class="errores.stockActual ? 'border-[#B91C1C]' : 'border-slate-400'"
          />
          <p v-if="errores.stockActual" id="error-prod-stock" role="alert" class="mt-1 text-xs font-bold text-[#B91C1C] flex items-center gap-1">
            <AlertCircle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{{ errores.stockActual }}</span>
          </p>
        </div>

        <div>
          <label for="prod-unidad" class="block text-sm font-bold text-slate-900 mb-1">
            Unidad de medida <span class="text-[#B91C1C]" aria-hidden="true">*</span>
          </label>

          <input
            id="prod-unidad"
            v-model="unidadMedida"
            @input="marcarModificado"
            type="text"
            required
            :aria-invalid="Boolean(errores.unidadMedida)"
            :aria-describedby="errores.unidadMedida ? 'error-prod-unidad' : undefined"
            placeholder="cajas, barriles, sacos..."
            class="w-full px-3 py-2 bg-white border-2 rounded-md text-slate-900 text-sm min-h-[42px]"
            :class="errores.unidadMedida ? 'border-[#B91C1C]' : 'border-slate-400'"
          />
          <p v-if="errores.unidadMedida" id="error-prod-unidad" role="alert" class="mt-1 text-xs font-bold text-[#B91C1C] flex items-center gap-1">
            <AlertCircle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{{ errores.unidadMedida }}</span>
          </p>
        </div>
      </div>

      <!-- Slider -->
      <div class="p-3 bg-slate-50 border border-slate-300 rounded-md">
        <div class="flex items-center justify-between mb-1">
          <label for="prod-umbral" class="text-sm font-bold text-slate-900">
            Umbral de aviso de stock bajo
          </label>

          <span class="text-sm font-bold text-[#15803D] bg-green-100 px-2.5 py-0.5 rounded">
            {{ stockMinimo }} {{ unidadMedida || 'uds' }}
          </span>
        </div>

        <input
          id="prod-umbral"
          v-model.number="stockMinimo"
          @input="marcarModificado"
          type="range"
          min="1"
          max="30"
          step="1"
          class="w-full accent-[#15803D] cursor-pointer h-2 bg-slate-300 rounded-lg"
        />
        <div class="flex justify-between text-xs text-slate-600 mt-1">
          <span>1 (mínimo)</span>
          <span>15</span>
          <span>30 (alta rotación)</span>
        </div>
      </div>

      <!-- Radio buttons -->
      <fieldset class="border border-slate-300 rounded-md p-3">
        <legend class="text-sm font-bold text-slate-900 px-1">
          Prioridad de reposición
        </legend>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
          <label
            v-for="opcion in (['Normal', 'Urgente', 'Crítica (Acto hoy)'] as PrioridadReposicion[])"
            :key="opcion"
            class="flex items-center gap-2 p-2 rounded border cursor-pointer text-xs font-semibold"
            :class="prioridad === opcion ? 'bg-green-50 border-[#15803D] text-slate-900' : 'bg-white border-slate-300 text-slate-700'"
          >
            <input
              type="radio"
              name="prioridad-reposicion"
              :value="opcion"
              v-model="prioridad"
              @change="marcarModificado"
              class="w-4 h-4 accent-[#15803D]"
            />
            <span>{{ opcion }}</span>
          </label>
        </div>
      </fieldset>

      <!-- Fecha caducidad -->
      <div>
        <label for="prod-caducidad" class="block text-sm font-bold text-slate-900 mb-1">
          Fecha de caducidad o revisión <span class="text-[#B91C1C]" aria-hidden="true">*</span>
        </label>

        <input
          id="prod-caducidad"
          v-model="fechaCaducidad"
          @change="marcarModificado"
          type="date"
          :min="hoyISO"
          required
          :aria-invalid="Boolean(errores.fechaCaducidad)"
          :aria-describedby="errores.fechaCaducidad ? 'error-prod-caducidad' : undefined"
          class="w-full px-3 py-2 bg-white border-2 rounded-md text-slate-900 text-sm min-h-[42px]"
          :class="errores.fechaCaducidad ? 'border-[#B91C1C]' : 'border-slate-400'"
        />
        <p v-if="errores.fechaCaducidad" id="error-prod-caducidad" role="alert" class="mt-1 text-xs font-bold text-[#B91C1C] flex items-center gap-1">
          <AlertCircle class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{{ errores.fechaCaducidad }}</span>
        </p>
      </div>

      <!-- Checkbox aislado -->
      <div class="pt-1">
        <label class="inline-flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-900">

          <input
            type="checkbox"
            v-model="disponibleEnBarra"
            @change="marcarModificado"
            class="w-5 h-5 accent-[#15803D] rounded"
          />
          <span>Disponible inmediatamente en el TPV de la barra</span>
        </label>
      </div>

      <!-- Botonera principal al final -->
      <div class="pt-3 border-t border-slate-300 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          @click="emit('cancelar')"
          :disabled="estadoFormulario === 'GUARDANDO'"
          class="btn-secondary text-sm"
        >
          <RotateCcw class="w-4 h-4" aria-hidden="true" />
          <span>Limpiar / Cancelar</span>
        </button>

        <button
          type="submit"
          :disabled="estadoFormulario === 'GUARDANDO'"
          class="btn-primary text-sm"
        >
          <Loader2 v-if="estadoFormulario === 'GUARDANDO'" class="w-4 h-4 animate-spin" aria-hidden="true" />
          <Save v-else class="w-4 h-4" aria-hidden="true" />
          <span>{{ estadoFormulario === 'GUARDANDO' ? 'Guardando...' : 'Guardar lote (Ctrl+S)' }}</span>
        </button>
      </div>
    </form>
  </section>
</template>