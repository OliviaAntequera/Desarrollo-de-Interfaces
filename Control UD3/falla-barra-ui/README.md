# Falla Barra UI (`falla-barra-ui` v1.0.0)

Librería de componentes visuales reutilizables desarrollada en **Vue 3** y **Tailwind CSS** para agilizar la gestión de consumiciones en barra y el control de turnos de personal en eventos y comisiones falleras.

Proyecto desarrollado para el módulo **Desarrollo de Interfaces (2.º DAM — UD03: Creación de componentes visuales)**.

---

## Arquitectura y criterios técnicos aplicados

* **Encapsulación y modularidad:** El estado interno (`quantity`, avisos, subtotales) está protegido mediante reactividad interna (`ref`, `computed`) y solo se expone una API pública controlada mediante `props`, `defineEmits` y `defineExpose`.
* **Separación entre lógica pura y vista:** El cálculo decimal exacto en céntimos enteros (`priceCalculator.js`) está desacoplado de los componentes visuales para evitar errores de coma flotante y facilitar las pruebas unitarias.
* **Desacoplamiento mediante eventos personalizados:** Los componentes notifican cambios semánticos (`consumption-changed`, `state-cycle-requested`) sin acoplarse a servicios externos ni tiendas globales.
* **Accesibilidad y estilos por clases:** Uso de clases semánticas en CSS, atributos ARIA (`aria-label`, `aria-live`, `role="status"`, `role="alert"`) y mensajes textuales para no depender únicamente del color.
* **Empaquetado distribuible:** Compilado en modo librería con Vite (`dist/`), declarando `vue` como `peerDependency` y excluyendo los archivos de prueba del artefacto final.

---

## Estructura del proyecto

```text
falla-barra-ui/
├── dist/                           # Artefacto compilado listo para distribuir
├── src/
│   ├── assets/
│   │   └── style.css               # Conexión con Tailwind CSS
│   ├── components/
│   │   ├── DrinkStepperCard.vue    # Componente compuesto: tarjeta de consumición con stock
│   │   └── ShiftStatusBadge.vue    # Componente de estado: etiqueta sincronizada de turno
│   ├── utils/
│   │   └── priceCalculator.js      # Lógica pura: validación decimal y cálculo en céntimos
│   ├── tests/                      # Batería de pruebas automatizadas (Vitest + Vue Test Utils)
│   ├── index.js                    # Fachada pública de exportación de la librería
│   ├── App.vue                     # Pantalla de demostración e integración
│   └── main.js                     # Arranque de la aplicación de demostración
├── package.json                    # Metadatos, versión y puntos de entrada
├── vite.config.ts                  # Configuración en Modo Librería y entorno para tests
└── README.md
```

---

## Instalación y comandos disponibles

```bash
# 1. Instalar dependencias
npm install

# 2. Ejecutar pruebas unitarias y de componente (Vitest + Vue Test Utils)
npm test

# 3. Empaquetar la librería en la carpeta dist/
npm run build

# 4. Arrancar la pantalla de demostración en el navegador
npm run dev
```

---

## Referencia de la API pública

### 1. `DrinkStepperCard`
Tarjeta interactiva de consumición con selector numérico (`+` / `−`), cálculo exacto de subtotales en céntimos enteros y control de límite de stock accesible.

#### Propiedades de diseño (`props`)
| Nombre | Tipo | Por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `productName` | `String` | *(obligatoria)* | Nombre visible de la consumición o producto. |
| `unitPrice` | `Number \| String` | *(obligatoria)* | Precio unitario (admite coma o punto decimal; valida `>= 0`). |
| `maxStock` | `Number \| null` | `null` | Límite máximo de unidades disponibles (`null` = sin límite). |
| `disabled` | `Boolean` | `false` | Deshabilita toda interacción con el componente. |

#### Eventos personalizados (`emits`)
* **`consumption-changed`**: Emitido cada vez que cambia la cantidad seleccionada. Entrega el objeto `{ productName, quantity, subtotal }`.

#### Métodos de control públicos (`defineExpose`)
* `reset()`: Reinicia la cantidad a `0`, limpia avisos de stock y emite `consumption-changed` si había unidades seleccionadas.
* `increment()` / `decrement()`: Modifican la cantidad respetando el stock máximo y el estado `disabled`.
* `getQuantity()` / `getSubtotal()`: Devuelven el estado interno actual en modo solo lectura.

---

### 2. `ShiftStatusBadge`
Indicador visual de estado de turno con sincronización estricta entre texto visible, clase CSS semántica y atributos de accesibilidad.

#### Propiedades de diseño (`props`)
| Nombre | Tipo | Por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `state` | `'LIBRE' \| 'EN_TURNO' \| 'DESCANSO'` | `'LIBRE'` | Estado actual del turno del trabajador. |
| `interactive` | `Boolean` | `false` | Si es `true`, permite pulsar para solicitar rotación al siguiente estado. |

#### Eventos personalizados (`emits`)
* **`state-cycle-requested`**: Emitido al hacer clic cuando `interactive="true"`, enviando el siguiente estado sugerido (`'LIBRE'`, `'EN_TURNO'` o `'DESCANSO'`).

---

## Ejemplo de integración

```vue
<script setup>
import { ref } from 'vue';
import {
  DrinkStepperCard,
  ShiftStatusBadge,
  formatCurrency,
} from 'falla-barra-ui';
import 'falla-barra-ui/style.css';

const total = ref(0);
const turno = ref('EN_TURNO');

function actualizarCuenta(payload) {
  total.value = payload.subtotal;
}
</script>

<template>
  <DrinkStepperCard :max-stock="10" :unit-price="1.5" @consumption-changed="actualizarCuenta" product-name="Cerveza de barril"/>
  <p>Subtotal: {{ formatCurrency(total) }}</p>

  <ShiftStatusBadge :interactive="true" :state="turno" @state-cycle-requested="(nuevoEstado) ="> (turno = nuevoEstado)"
  />
</template>
```