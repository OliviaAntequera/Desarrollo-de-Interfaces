<script setup lang="ts">
import { ref, computed } from 'vue'
import logo from './assets/logo.svg'
import {
  Package,
  Truck,
  AlertOctagon,
  Undo2,
  CheckCircle2,
  PackageCheck,
  AlertTriangle,
  Store
} from 'lucide-vue-next'
import AppMenuBar from './components/AppMenuBar.vue'
import InventoryList from './components/InventoryList.vue'
import InventoryForm from './components/InventoryForm.vue'
import ConfirmDeleteModal from './components/ConfirmDeleteModal.vue'
import HelpShortcutsModal from './components/HelpShortcutsModal.vue'
import {
  PRODUCTOS_INICIALES,
  PEDIDOS_INICIALES,
  MERMAS_INICIALES
} from './data/mockInventory'
import type {
  ProductoInventario,
  PedidoProveedor,
  RegistroMerma,
  DensidadVista,
  VistaActiva
} from './types/inventory'

const vistaActiva = ref<VistaActiva>('inventario')
const densidad = ref<DensidadVista>('comoda')

const productos = ref<ProductoInventario[]>([...PRODUCTOS_INICIALES])
const pedidos = ref<PedidoProveedor[]>([...PEDIDOS_INICIALES])
const mermas = ref<RegistroMerma[]>([...MERMAS_INICIALES])

const productoSeleccionado = ref<ProductoInventario | null>(null)
const productoAEliminar = ref<ProductoInventario | null>(null)
const ayudaAbierta = ref(false)
const isFormDirty = ref(false)
const formRef = ref<InstanceType<typeof InventoryForm> | null>(null)

const historialSnapshot = ref<ProductoInventario[] | null>(null)
const toastMensaje = ref<string | null>(null)
let toastTimer: number | undefined

function mostrarToast(mensaje: string, conDeshacer = false) {
  toastMensaje.value = mensaje
  if (!conDeshacer) {
    historialSnapshot.value = null
  }
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMensaje.value = null
  }, 6000)
}

function guardarSnapshot() {
  historialSnapshot.value = JSON.parse(JSON.stringify(productos.value))
}

function deshacerUltimoCambio() {
  if (!historialSnapshot.value) return
  productos.value = historialSnapshot.value
  historialSnapshot.value = null
  productoSeleccionado.value = null
  mostrarToast('Cambio revertido correctamente.', false)
}

function prepararNuevoLote() {
  vistaActiva.value = 'inventario'
  productoSeleccionado.value = null
}

function seleccionarProducto(prod: ProductoInventario) {
  productoSeleccionado.value = { ...prod }
}

function guardarProducto(datos: ProductoInventario, esNuevo: boolean) {
  guardarSnapshot()
  if (esNuevo) {
    productos.value.unshift(datos)
    productoSeleccionado.value = { ...datos }
    mostrarToast(`Lote "${datos.nombre}" añadido al inventario.`, true)
  } else {
    const idx = productos.value.findIndex((p) => p.id === datos.id)
    if (idx !== -1) {
      productos.value[idx] = datos
      productoSeleccionado.value = { ...datos }
      mostrarToast(`Referencia "${datos.nombre}" actualizada.`, true)
    }
  }
}

function toggleDisponibleBarra(id: string) {
  const prod = productos.value.find((p) => p.id === id)
  if (!prod) return
  guardarSnapshot()
  prod.disponibleEnBarra = !prod.disponibleEnBarra
  if (productoSeleccionado.value?.id === id) {
    productoSeleccionado.value.disponibleEnBarra = prod.disponibleEnBarra
  }
  mostrarToast(
    `${prod.nombre}: ${prod.disponibleEnBarra ? 'activado' : 'ocultado'} en TPV de barra.`,
    true
  )
}

function confirmarEliminacion() {
  if (!productoAEliminar.value) return
  const nombreEliminado = productoAEliminar.value.nombre
  guardarSnapshot()
  productos.value = productos.value.filter((p) => p.id !== productoAEliminar.value?.id)
  if (productoSeleccionado.value?.id === productoAEliminar.value.id) {
    productoSeleccionado.value = null
  }
  productoAEliminar.value = null
  mostrarToast(`Se eliminó "${nombreEliminado}".`, true)
}

function exportarCSV() {
  const cabecera = 'ID,Nombre,Categoria,Proveedor,StockActual,StockMinimo,Unidad,Caducidad,DisponibleBarra\n'
  const filas = productos.value
    .map(
      (p) =>
        `"${p.id}","${p.nombre}","${p.categoria}","${p.proveedor}",${p.stockActual},${p.stockMinimo},"${p.unidadMedida}","${p.fechaCaducidad}",${p.disponibleEnBarra ? 'Si' : 'No'}`
    )
    .join('\n')

  const blob = new Blob([cabecera + filas], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `inventario-casal-falla-${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(url)
  mostrarToast('Archivo CSV de inventario descargado.', false)
}

function recibirPedido(pedido: PedidoProveedor) {
  pedido.estado = 'Recibido'
  const prod = productos.value.find((p) => p.nombre === pedido.productoNombre)
  if (prod) {
    guardarSnapshot()
    prod.stockActual += pedido.cantidad
    mostrarToast(`Recepción confirmada: +${pedido.cantidad} ${prod.unidadMedida} de ${prod.nombre}.`, true)
  } else {
    mostrarToast(`Pedido ${pedido.id} marcado como recibido.`, false)
  }
}

const totalStockBajo = computed(
  () => productos.value.filter((p) => p.stockActual < p.stockMinimo).length
)

const totalActivosBarra = computed(
  () => productos.value.filter((p) => p.disponibleEnBarra).length
)
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <a
      href="#contenido-principal"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#15803D] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold"
    >
      Saltar al contenido principal
    </a>

    <!-- Cabecera unificada -->
    <header class="bg-slate-900 border-t-4 border-t-[#15803D] border-b border-slate-200 px-4 sm:px-6 py-4">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3.5">
          <div class="bg-[#15803D] text-white p-1.5 rounded-xl shadow-xs" aria-hidden="true">
            <img
              :src="logo"
              alt=""
              class="h-12 w-12 object-contain rounded-xl bg-slate-800 p-1 border border-slate-200 shadow-xs shrink-0"
            />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-wider text-[#15803D] bg-green-50 border border-green-200 px-2 py-0.5 rounded-md">
                Casal Fallero · Suite Barra
              </span>
            </div>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight mt-0.5">
              Gestión de Inventario y Proveedores
            </h1>
          </div>
        </div>

        <!-- Resumen rápido estilo tarjetas KPI de falla-barra-ui -->
        <div class="flex flex-wrap items-center gap-3">
          <div class="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 flex items-center gap-2.5">
            <Store class="w-4 h-4 text-[#15803D]" aria-hidden="true" />
            <div class="text-xs">
              <span class="text-slate-600 block">Activos en TPV</span>
              <strong class="text-sm font-bold text-slate-900">{{ totalActivosBarra }} / {{ productos.length }}</strong>
            </div>
          </div>

          <div
            :class="[
              'border rounded-xl px-3.5 py-2 flex items-center gap-2.5',
              totalStockBajo > 0
                ? 'bg-[#FEF3C7] border-amber-300 text-[#92400E]'
                : 'bg-[#D1FAE5] border-emerald-300 text-[#065F46]'
            ]"
          >
            <AlertTriangle v-if="totalStockBajo > 0" class="w-4 h-4 shrink-0" aria-hidden="true" />
            <CheckCircle2 v-else class="w-4 h-4 shrink-0" aria-hidden="true" />
            <div class="text-xs">
              <span class="block font-medium">Alertas reposición</span>
              <strong class="text-sm font-bold">{{ totalStockBajo }} bajo mínimos</strong>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Barra de menús con atajos reales -->
    <AppMenuBar
      :has-selection="Boolean(productoSeleccionado)"
      :can-undo="Boolean(historialSnapshot)"
      :is-form-dirty="isFormDirty"
      :densidad="densidad"
      @nuevo="prepararNuevoLote"
      @guardar="formRef?.procesarGuardado()"
      @exportar="exportarCSV"
      @deshacer="deshacerUltimoCambio"
      @eliminar="productoAEliminar = productoSeleccionado"
      @update:densidad="densidad = $event"
      @abrir-ayuda="ayudaAbierta = true"
    />

    <!-- Navegación principal por tareas -->
    <div class="bg-white border-b border-slate-200 px-4 sm:px-6">
      <div class="max-w-7xl mx-auto flex flex-wrap gap-2 py-2.5" role="tablist" aria-label="Módulos de gestión">
        <button
          type="button"
          role="tab"
          :aria-selected="vistaActiva === 'inventario'"
          @click="vistaActiva = 'inventario'"
          :class="[
            'px-4 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 min-h-[42px] border-2 transition-colors',
            vistaActiva === 'inventario'
              ? 'bg-[#15803D] text-white border-[#15803D]'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
          ]"
        >
          <Package class="w-4 h-4" aria-hidden="true" />
          <span>1. Inventario en Barra</span>
        </button>

        <button
          type="button"
          role="tab"
          :aria-selected="vistaActiva === 'pedidos'"
          @click="vistaActiva = 'pedidos'"
          :class="[
            'px-4 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 min-h-[42px] border-2 transition-colors',
            vistaActiva === 'pedidos'
              ? 'bg-[#15803D] text-white border-[#15803D]'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
          ]"
        >
          <Truck class="w-4 h-4" aria-hidden="true" />
          <span>2. Pedidos a Proveedores ({{ pedidos.filter(p => p.estado === 'Pendiente').length }})</span>
        </button>

        <button
          type="button"
          role="tab"
          :aria-selected="vistaActiva === 'mermas'"
          @click="vistaActiva = 'mermas'"
          :class="[
            'px-4 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 min-h-[42px] border-2 transition-colors',
            vistaActiva === 'mermas'
              ? 'bg-[#15803D] text-white border-[#15803D]'
              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
          ]"
        >
          <AlertOctagon class="w-4 h-4" aria-hidden="true" />
          <span>3. Incidencias y Mermas ({{ mermas.length }})</span>
        </button>
      </div>
    </div>

    <!-- Contenido principal -->
    <main id="contenido-principal" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
      <div v-if="vistaActiva === 'inventario'" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-7">
          <InventoryList
            :productos="productos"
            :selected-id="productoSeleccionado?.id ?? null"
            :densidad="densidad"
            @seleccionar="seleccionarProducto"
            @nuevo="prepararNuevoLote"
            @toggle-barra="toggleDisponibleBarra"
          />
        </div>

        <div class="lg:col-span-5">
          <InventoryForm
            ref="formRef"
            :producto-seleccionado="productoSeleccionado"
            @guardar="guardarProducto"
            @cancelar="prepararNuevoLote"
            @solicitar-eliminar="productoAEliminar = $event"
            @dirty-change="isFormDirty = $event"
          />
        </div>
      </div>

      <section v-else-if="vistaActiva === 'pedidos'" aria-labelledby="heading-pedidos" class="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <h2 id="heading-pedidos" class="text-lg font-bold text-slate-900 mb-1">
          Pedidos pendientes de recepción en el Casal
        </h2>
        <p class="text-sm text-slate-600 mb-4">
          Al confirmar la recepción de un pedido, las unidades se suman automáticamente al stock disponible.
        </p>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="border-b-2 border-slate-200 bg-slate-50 text-slate-900">
                <th class="py-3 px-4 font-bold">Pedido</th>
                <th class="py-3 px-4 font-bold">Producto</th>
                <th class="py-3 px-4 font-bold">Proveedor</th>
                <th class="py-3 px-4 font-bold">Cantidad</th>
                <th class="py-3 px-4 font-bold">Entrega prevista</th>
                <th class="py-3 px-4 font-bold">Estado / Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="ped in pedidos" :key="ped.id" class="hover:bg-slate-50">
                <td class="py-3 px-4 font-mono font-bold text-slate-800">{{ ped.id }}</td>
                <td class="py-3 px-4 font-semibold text-slate-900">{{ ped.productoNombre }}</td>
                <td class="py-3 px-4 text-slate-700">{{ ped.proveedor }}</td>
                <td class="py-3 px-4 font-bold text-slate-900">{{ ped.cantidad }} uds</td>
                <td class="py-3 px-4 text-slate-700">{{ ped.fechaEntregaPrevista }}</td>
                <td class="py-3 px-4">
                  <button
                    v-if="ped.estado === 'Pendiente'"
                    type="button"
                    @click="recibirPedido(ped)"
                    class="btn-primary text-xs px-3 py-1.5 min-h-[38px]"
                  >
                    <PackageCheck class="w-4 h-4" aria-hidden="true" />
                    <span>Confirmar recepción</span>
                  </button>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46]"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Recibido en almacén</span>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-else-if="vistaActiva === 'mermas'" aria-labelledby="heading-mermas" class="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <h2 id="heading-mermas" class="text-lg font-bold text-slate-900 mb-1">
          Registro de mermas e incidencias de barra
        </h2>
        <p class="text-sm text-slate-600 mb-4">
          Control de envases defectuosos, roturas durante actos o productos caducados para reclamación a proveedor.
        </p>

        <ul class="divide-y divide-slate-200 border border-slate-200 rounded-xl">
          <li v-for="merma in mermas" :key="merma.id" class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span class="font-bold text-slate-900">{{ merma.productoNombre }}</span>
              <span class="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                -{{ merma.cantidadPerdida }} ud · {{ merma.motivo }}
              </span>
              <p class="text-xs text-slate-700 mt-1">{{ merma.observaciones }}</p>
            </div>
            <span class="text-xs font-mono text-slate-600 shrink-0">Fecha: {{ merma.fecha }}</span>
          </li>
        </ul>
      </section>
    </main>

    <!-- Toast / Snackbar no modal con opción Deshacer -->
    <div
      v-if="toastMensaje"
      role="status"
      aria-live="polite"
      class="fixed bottom-4 right-4 z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-center gap-3 max-w-md"
    >
      <CheckCircle2 class="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
      <span class="text-sm font-medium">{{ toastMensaje }}</span>
      <button
        v-if="historialSnapshot"
        type="button"
        @click="deshacerUltimoCambio"
        class="ml-auto bg-white text-slate-900 hover:bg-slate-200 font-bold text-xs px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 shrink-0"
      >
        <Undo2 class="w-3.5 h-3.5" aria-hidden="true" />
        <span>Deshacer</span>
      </button>
    </div>

    <ConfirmDeleteModal
      :producto="productoAEliminar"
      @confirmar="confirmarEliminacion"
      @cancelar="productoAEliminar = null"
    />

    <HelpShortcutsModal
      :abierto="ayudaAbierta"
      @cerrar="ayudaAbierta = false"
    />
  </div>
</template>