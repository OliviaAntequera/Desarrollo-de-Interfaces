<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  Plus,
  PackageOpen
} from 'lucide-vue-next'
import type { ProductoInventario, CategoriaProducto, DensidadVista } from '../types/inventory'

const props = defineProps<{
  productos: ProductoInventario[]
  selectedId: string | null
  densidad: DensidadVista
}>()

const emit = defineEmits<{
  (e: 'seleccionar', producto: ProductoInventario): void
  (e: 'nuevo'): void
  (e: 'toggleBarra', id: string): void
}>()

const busqueda = ref('')
const categoriaFiltro = ref<CategoriaProducto | 'Todas'>('Todas')
const soloStockBajo = ref(false)

const productosFiltrados = computed(() => {
  return props.productos.filter((p) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      p.proveedor.toLowerCase().includes(busqueda.value.toLowerCase())
    const coincideCategoria =
      categoriaFiltro.value === 'Todas' || p.categoria === categoriaFiltro.value
    const coincideStock = !soloStockBajo.value || p.stockActual < p.stockMinimo

    return coincideTexto && coincideCategoria && coincideStock
  })
})

function limpiarFiltros() {
  busqueda.value = ''
  categoriaFiltro.value = 'Todas'
  soloStockBajo.value = false
}
</script>

<template>
  <section aria-labelledby="heading-inventario" class="bg-white border border-slate-300 rounded-lg shadow-sm flex flex-col">
    <!-- Cabecera del bloque -->
    <div class="p-4 border-b border-slate-300 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="heading-inventario" class="text-lg font-bold text-slate-900">
          Existencias en Casal y Barra
        </h2>
        <p class="text-sm text-slate-600">
          Mostrando {{ productosFiltrados.length }} de {{ productos.length }} referencias registradas
        </p>
      </div>

      <button type="button" @click="emit('nuevo')" class="btn-primary text-sm">
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Nuevo lote (Ctrl+N)</span>
      </button>
    </div>

    <!-- Barra de filtros -->
    <div class="p-4 bg-slate-50 border-b border-slate-300 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
      <div class="md:col-span-5">
        <label for="filtro-busqueda" class="block text-sm font-semibold text-slate-900 mb-1">
          Buscar producto o proveedor
        </label>
        <div class="relative">
          <Search class="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="filtro-busqueda"
            v-model="busqueda"
            type="search"
            placeholder="Ej. Cerveza, hielo, horno..."
            class="w-full pl-9 pr-3 py-2 bg-white border-2 border-slate-400 rounded-md text-slate-900 text-sm min-h-[42px]"
          />
        </div>
      </div>

      <div class="md:col-span-4">
        <label for="filtro-categoria" class="block text-sm font-semibold text-slate-900 mb-1">
          Categoría
        </label>
        <select
          id="filtro-categoria"
          v-model="categoriaFiltro"
          class="w-full px-3 py-2 bg-white border-2 border-slate-400 rounded-md text-slate-900 text-sm min-h-[42px]"
        >
          <option value="Todas">Todas las categorías</option>
          <option value="Bebidas">Bebidas</option>
          <option value="Alimentación">Alimentación</option>
          <option value="Menaje">Menaje</option>
          <option value="Hielo y Gases">Hielo y Gases</option>
        </select>
      </div>

      <div class="md:col-span-3 flex items-center min-h-[42px]">
        <label class="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold text-slate-900">
          <input
            type="checkbox"
            v-model="soloStockBajo"
            class="w-5 h-5 accent-[#0D47A1] rounded border-slate-500"
          />
          <span>Solo stock bajo</span>
        </label>
      </div>
    </div>

    <!-- Estado vacío accesible si los filtros no devuelven resultados -->
    <div v-if="productosFiltrados.length === 0" class="p-8 text-center">
      <PackageOpen class="w-10 h-10 text-slate-500 mx-auto mb-2" aria-hidden="true" />
      <p class="font-bold text-slate-900">No hay productos que coincidan con estos filtros</p>
      <p class="text-sm text-slate-600 mt-1 mb-4">Prueba a limpiar la búsqueda o desmarcar la alerta de stock bajo.</p>
      <button type="button" @click="limpiarFiltros" class="btn-secondary text-sm">
        Restablecer filtros
      </button>
    </div>

    <!-- Listado de tarjetas/filas seleccionables -->
    <ul v-else role="listbox" aria-label="Listado de productos del inventario" class="divide-y divide-slate-200">
      <li
        v-for="prod in productosFiltrados"
        :key="prod.id"
        role="option"
        :aria-selected="selectedId === prod.id"
        @click="emit('seleccionar', prod)"
        @keydown.enter.self="emit('seleccionar', prod)"
        @keydown.space.prevent.self="emit('seleccionar', prod)"
        tabindex="0"
        :class="[
          'cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3',
          densidad === 'compacta' ? 'px-4 py-2.5' : 'px-4 py-4',
        selectedId === prod.id
        ? 'bg-green-50 border-l-4 border-l-[#15803D]'
        : 'hover:bg-slate-50 border-l-4 border-l-transparent'
        ]"
      >
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-slate-900">{{ prod.nombre }}</span>
            <span class="text-xs font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-800">
              {{ prod.categoria }}
            </span>

            <!-- Alerta multicanal -->
            <span
              v-if="prod.stockActual < prod.stockMinimo"
              class="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-amber-400"
            >
              <AlertTriangle class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stock bajo ({{ prod.stockActual }}/{{ prod.stockMinimo }} {{ prod.unidadMedida }})</span>
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] border border-emerald-400"
            >
              <CheckCircle2 class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Óptimo ({{ prod.stockActual }} {{ prod.unidadMedida }})</span>
            </span>
          </div>

          <p class="text-xs text-slate-600">
            Proveedor: <strong class="font-medium text-slate-800">{{ prod.proveedor }}</strong> · Caducidad: {{ prod.fechaCaducidad }}
          </p>
        </div>

        <!-- Control Switch -->
        <div class="flex items-center gap-2.5 shrink-0" @click.stop>
          <span :id="`switch-label-${prod.id}`" class="text-xs font-semibold text-slate-700">
            {{ prod.disponibleEnBarra ? 'Activo en barra' : 'Oculto en barra' }}
          </span>
          <button
            type="button"
            role="switch"
            :aria-checked="prod.disponibleEnBarra"
            :aria-labelledby="`switch-label-${prod.id}`"
            @click="emit('toggleBarra', prod.id)"
            :class="[
              'relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
              prod.disponibleEnBarra ? 'bg-[#15803D]' : 'bg-slate-400'
            ]"
          >
            <span
              aria-hidden="true"
              :class="[
                'pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                prod.disponibleEnBarra ? 'translate-x-5' : 'translate-x-0'
              ]"
            />
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>