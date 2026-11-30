import type { ProductoInventario, PedidoProveedor, RegistroMerma } from '../types/inventory'

export const PROVEEDORES_FALLA = [
  'Distribuciones Levante S.L.',
  'Cervezas Turia / Damm',
  'Horno Tradicional El Micalet',
  'Hielos del Mediterráneo',
  'Suministros Hostelería València'
]

export const PRODUCTOS_INICIALES: ProductoInventario[] = [
  {
    id: 'PRD-001',
    nombre: 'Cerveza de Tirador (Barril 30L)',
    categoria: 'Bebidas',
    proveedor: 'Cervezas Turia / Damm',
    stockActual: 2,
    stockMinimo: 5,
    unidadMedida: 'barriles',
    prioridad: 'Crítica (Acto hoy)',
    fechaCaducidad: '2027-04-15',
    disponibleEnBarra: true,
    notas: 'Necesario tener reserva fría para la mascletà y cena.'
  },
  {
    id: 'PRD-002',
    nombre: 'Refresco de Cola (Caja 24 latas)',
    categoria: 'Bebidas',
    proveedor: 'Distribuciones Levante S.L.',
    stockActual: 14,
    stockMinimo: 8,
    unidadMedida: 'cajas',
    prioridad: 'Normal',
    fechaCaducidad: '2027-08-20',
    disponibleEnBarra: true
  },
  {
    id: 'PRD-003',
    nombre: 'Bocadillos Lomo con Queso (Pack 20 panecillos)',
    categoria: 'Alimentación',
    proveedor: 'Horno Tradicional El Micalet',
    stockActual: 3,
    stockMinimo: 6,
    unidadMedida: 'packs',
    prioridad: 'Urgente',
    fechaCaducidad: '2026-12-03',
    disponibleEnBarra: true,
    notas: 'Encargar antes de las 18:00 para el turno de noche.'
  },
  {
    id: 'PRD-004',
    nombre: 'Vasos Reutilizables Falla (Caja 100 uds)',
    categoria: 'Menaje',
    proveedor: 'Suministros Hostelería València',
    stockActual: 9,
    stockMinimo: 4,
    unidadMedida: 'cajas',
    prioridad: 'Normal',
    fechaCaducidad: '2029-12-31',
    disponibleEnBarra: true
  },
  {
    id: 'PRD-005',
    nombre: 'Sacos de Hielo Cubito (10 kg)',
    categoria: 'Hielo y Gases',
    proveedor: 'Hielos del Mediterráneo',
    stockActual: 0,
    stockMinimo: 10,
    unidadMedida: 'sacos',
    prioridad: 'Crítica (Acto hoy)',
    fechaCaducidad: '2027-01-30',
    disponibleEnBarra: false,
    notas: 'Agotado tras la verbena; desactivado temporalmente en TPV.'
  }
]

export const PEDIDOS_INICIALES: PedidoProveedor[] = [
  {
    id: 'PED-101',
    productoNombre: 'Sacos de Hielo Cubito (10 kg)',
    proveedor: 'Hielos del Mediterráneo',
    cantidad: 20,
    prioridad: 'Crítica (Acto hoy)',
    fechaEntregaPrevista: '2026-12-01',
    estado: 'Pendiente'
  },
  {
    id: 'PED-102',
    productoNombre: 'Cerveza de Tirador (Barril 30L)',
    proveedor: 'Cervezas Turia / Damm',
    cantidad: 6,
    prioridad: 'Urgente',
    fechaEntregaPrevista: '2026-12-02',
    estado: 'Pendiente'
  }
]

export const MERMAS_INICIALES: RegistroMerma[] = [
  {
    id: 'MER-01',
    productoNombre: 'Cerveza de Tirador (Barril 30L)',
    cantidadPerdida: 1,
    motivo: 'Barril/Envase defectuoso',
    fecha: '2026-11-29',
    observaciones: 'Pérdida de presión en válvula; pendiente abono proveedor.'
  }
]