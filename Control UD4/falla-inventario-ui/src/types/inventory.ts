export type CategoriaProducto = 'Bebidas' | 'Alimentación' | 'Menaje' | 'Hielo y Gases'

export type PrioridadReposicion = 'Normal' | 'Urgente' | 'Crítica (Acto hoy)'

export type EstadoFormulario = 'EDITANDO' | 'VALIDANDO' | 'GUARDANDO' | 'GUARDADO' | 'ERROR'

export type DensidadVista = 'comoda' | 'compacta'

export type VistaActiva = 'inventario' | 'pedidos' | 'mermas'

export interface ProductoInventario {
  id: string
  nombre: string
  categoria: CategoriaProducto
  proveedor: string
  stockActual: number
  stockMinimo: number
  unidadMedida: string
  prioridad: PrioridadReposicion
  fechaCaducidad: string
  disponibleEnBarra: boolean
  notas?: string
}

export interface PedidoProveedor {
  id: string
  productoNombre: string
  proveedor: string
  cantidad: number
  prioridad: PrioridadReposicion
  fechaEntregaPrevista: string
  estado: 'Pendiente' | 'Recibido'
}

export interface RegistroMerma {
  id: string
  productoNombre: string
  cantidadPerdida: number
  motivo: 'Rotura en barra' | 'Caducidad' | 'Barril/Envase defectuoso'
  fecha: string
  observaciones: string
}