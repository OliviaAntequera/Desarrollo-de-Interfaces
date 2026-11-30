# Casal Fallero · Gestión de Inventario y Proveedores (`falla-inventario-ui`)

Aplicación web de gestión de existencias de barra, pedidos a proveedores y control de mermas para una comisión fallera, desarrollada como proyecto práctico de la **Unidad 4 de Desarrollo de Interfaces (2.º DAM)**.

El diseño mantiene una estética unificada con `falla-barra-ui` y aplica de forma práctica los estándares internacionales de usabilidad **ISO 9241** y accesibilidad **WCAG 2.2 nivel AA**.

---

## Stack Tecnológico

- **Framework:** Vue 3 (`<script setup>` + Composition API)
- **Lenguaje:** TypeScript (tipado estricto de modelos, props, eventos y estados)
- **Estilos:** Tailwind CSS v4 + Variables CSS (*Design Tokens* verificados WCAG 2.2 AA)
- **Iconografía:** Lucide Vue Next (`aria-hidden="true"` en iconos decorativos)
- **Empaquetador:** Vite

---

## Instalación y Comandos

```bash
# 1. Clonar el repositorio e instalar dependencias
npm install

# 2. Arrancar servidor de desarrollo local
npm run dev

# 3. Verificar tipado y compilar versión de producción (dist/)
npm run build
```

---

## Estructura del Proyecto

```text
falla-inventario-ui/
├── index.html
├── src/
│   ├── assets/
│   │   ├── main.css                  # Tokens CSS, foco de dos tonos y estados accesibles
│   │   └── logo.svg                  # Logotipo institucional del Casal Fallero
│   ├── components/
│   │   ├── AppMenuBar.vue            # Barra de menús (Archivo, Edición, Ver, Ayuda) + atajos
│   │   ├── InventoryList.vue         # Listado filtrable con alertas y switch inmediato
│   │   ├── InventoryForm.vue         # Formulario con máquina de estados y validación WCAG
│   │   ├── StockStatusBadge.vue      # Indicador multicanal (color + icono + texto)
│   │   ├── ConfirmDeleteModal.vue    # Diálogo modal exclusivo para acciones destructivas
│   │   └── HelpShortcutsModal.vue    # Guía rápida de accesibilidad y atajos (F1)
│   ├── data/
│   │   └── mockInventory.ts          # Datos iniciales de productos, pedidos y mermas
│   ├── types/
│   │   └── inventory.ts              # Interfaces y tipo EstadoFormulario
│   ├── App.vue                       # Orquestación de vistas, KPIs y Toast con Deshacer
│   └── main.ts                       # Punto de entrada de la aplicación
└── README.md
```

---

## Aplicación Práctica de los Contenidos de la Unidad 4

### 1. Usabilidad y Accesibilidad (ISO 9241 y WCAG 2.2 AA)
- **Contraste verificado (criterios 1.4.3 y 1.4.11):**
  - Color primario `#15803D` (`green-700`) sobre blanco `#FFFFFF` $\rightarrow$ ratio **5,13:1** (Cumple AA).
  - Estado *hover* `#166534` (`green-800`) sobre blanco $\rightarrow$ ratio **7,13:1** (Cumple AAA).
  - Texto principal `#0F172A` sobre blanco $\rightarrow$ ratio **17,74:1** (Cumple AAA).
  - Controles deshabilitados con colores propios (`#5A5F66` sobre `#E3E6EA`, ratio **5,14:1**) sin recurrir a bajar la opacidad.
- **Indicador de foco visible de dos tonos (criterios 2.4.7 y 2.4.11):** Anillo `:focus-visible` compuesto por borde interior blanco (`#FFFFFF`) y contorno exterior oscuro (`#0F172A`), acompañado de `scroll-padding` para evitar que elementos fijos oculten el control activo.
- **Multicanalidad (criterio 1.4.1):** Ningún estado o error depende exclusivamente del color; las alertas de stock y errores de validación combinan color, icono vectorial y texto explicativo (`StockStatusBadge.vue`).
- **Semántica y tecnologías de asistencia (criterios 1.3.1, 2.4.1, 3.3.1, 4.1.2):** Enlace de salto al contenido principal, etiquetas `<label for="...">` vinculadas a cada control, `aria-invalid`, `aria-describedby` y regiones vivas (`role="alert"` y `role="status"`).

### 2. Estructura, Menús y Atajos de Teclado
- **Arquitectura orientada a tareas:** Organización en tres módulos funcionales (*1. Inventario en Barra*, *2. Pedidos a Proveedores*, *3. Incidencias y Mermas*), separando navegación principal, filtros de vista y acciones contextuales.
- **Barra de menús (`AppMenuBar.vue`):** Orden convencional (*Archivo*, *Edición*, *Ver*, *Ayuda*), separadores visuales, puntos suspensivos (`...`) en acciones que abren diálogo, selector excluyente de densidad (*Vista cómoda* / *Vista compacta*) y opciones no disponibles deshabilitadas con *tooltip* explicativo en lugar de ocultas.
- **Atajos de teclado globales y visibles:**
  - `Ctrl + N`: Preparar nuevo lote en el formulario.
  - `Ctrl + S`: Validar y guardar cambios ejecutando exactamente las mismas reglas que el botón principal.
  - `Ctrl + Z`: Deshacer el último cambio reversible.
  - `Esc`: Cerrar menús desplegados o diálogos abiertos.
  - `F1`: Abrir guía de atajos y accesibilidad.
- **Dosificación de diálogos:** Ventana modal bloqueante (`ConfirmDeleteModal.vue`) reservada exclusivamente para acciones destructivas e irreversibles (con objeto afectado y consecuencia concreta); *Toast* no modal con botón **Deshacer** para confirmaciones reversibles.

### 3. Controles Interactivos y Secuencia de Control
- **Selección contextual de controles:**
  - *Select / desplegable* para listas amplias de proveedores.
  - *Radio buttons* para 3 niveles excluyentes de prioridad (*Normal*, *Urgente*, *Crítica*).
  - *Control deslizante (`range slider`)* para ajustar el umbral numérico de aviso de stock bajo.
  - *Casilla de verificación (`checkbox`)* para la activación inicial en TPV y filtros.
  - *Interruptor (`role="switch"`)* con efecto inmediato en cada fila del listado.
- **Máquina de estados y prevención de errores (`InventoryForm.vue`):** Control explícito mediante `EstadoFormulario` (`EDITANDO` $\rightarrow$ `VALIDANDO` $\rightarrow$ `GUARDANDO` $\rightarrow$ `GUARDADO` / `ERROR`), deshabilitación del botón durante el guardado para evitar dobles envíos, bloqueo por teclado de caracteres inválidos en campos numéricos y validación de fechas anteriores al día actual.

---

## Auditoría y Pruebas de Usabilidad (ISO 9241-11)

Se ha validado la interfaz combinando auditoría automática (**Lighthouse Accessibility** y **Contrast Checker**) con pruebas funcionales operadas exclusivamente mediante teclado:

| Tarea evaluada | Flujo ejecutado sin ratón | Tasa de éxito | Resultado |
| :--- | :--- | :---: | :--- |
| **T1. Alta con validación preventiva** | Pulsar `Ctrl+N`, intentar introducir valores negativos en stock (bloqueados) y enviar con fecha pasada. | 100 % | El sistema anuncia el error mediante `role="alert"` vinculado al campo (`aria-describedby`) y permite corregirlo sin perder datos. |
| **T2. Filtrado, cambio inmediato y reversión** | Activar filtro *"Solo stock bajo"*, conmutar disponibilidad en barra con el `switch` y revertir con `Ctrl+Z` / *Deshacer*. | 100 % | El cambio se refleja al instante y el *toast* no modal permite deshacer sin interrumpir la tarea. |
| **T3. Eliminación segura de referencia** | Seleccionar producto en el listado, pulsar *"Eliminar..."* y confirmar tras revisar consecuencias en el modal. | 100 % | El diálogo informa del impacto en el TPV y permite cancelar de forma segura con `Esc`. |