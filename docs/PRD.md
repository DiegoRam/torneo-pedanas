# PRD - Sistema de Gestión de Torneo de Tiro con Pedanas

## 1. Resumen Ejecutivo

### 1.1 Descripción del Producto
Aplicación web local para la gestión integral de torneos de tiro con pedanas, permitiendo el registro de participantes, seguimiento de puntuaciones por etapa y generación automática de podios por categoría.

### 1.2 Objetivo
Proporcionar una herramienta simple y eficiente para organizar y gestionar torneos de tiro, con persistencia de datos en archivo Excel local.

### 1.3 Stack Tecnológico
- **Frontend**: React 18+ con Vite
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **Persistencia**: Archivo Excel (.xlsx) local usando la librería `xlsx` (SheetJS)
- **Entorno**: Ejecución local únicamente

---

## 2. Especificaciones del Torneo

### 2.1 Estructura del Torneo

| Etapa | Distancia | Puntúa | Descripción |
|-------|-----------|--------|-------------|
| Prueba | 10 metros | ❌ No | Etapa de calentamiento/prueba |
| Etapa 1 | 10 metros | ✅ Sí | Primera ronda corta |
| Etapa 2 | 10 metros | ✅ Sí | Segunda ronda corta |
| Etapa 3 | 15 metros | ✅ Sí | Primera ronda larga |
| Etapa 4 | 15 metros | ✅ Sí | Segunda ronda larga |

**Nota**: La etapa de prueba se registra para que el competidor pueda comparar su rendimiento, pero NO suma para la clasificación ni el podio.

### 2.2 Categorías

| Categoría | Calibres Permitidos | Descripción |
|-----------|---------------------|-------------|
| **Light** | .22 LR | Armas de puño calibre pequeño |
| **Heavy** | .380 ACP, 9mm, .40 S&W, .45 ACP | Armas de puño calibre mayor |

### 2.3 Sistema de Puntuación Internacional

El blanco internacional de tiro de precisión con pistola consta de 10 anillos concéntricos:

| Zona | Puntos | Descripción |
|------|--------|-------------|
| X (Centro) | 10* | Centro exacto (desempate) |
| 10 | 10 | Anillo interior |
| 9 | 9 | - |
| 8 | 8 | - |
| 7 | 7 | - |
| 6 | 6 | - |
| 5 | 5 | - |
| 4 | 4 | - |
| 3 | 3 | - |
| 2 | 2 | - |
| 1 | 1 | Anillo exterior |
| 0 | 0 | Fuera del blanco |

**Nota**: El "X" cuenta como 10 puntos pero se registra separadamente para desempates.

### 2.4 Disparos por Etapa
- **Disparos por etapa**: 5 disparos
- **Puntuación máxima por etapa**: 50 puntos (5 disparos × 10 puntos)
- **Puntuación máxima total (clasificación)**: 200 puntos (4 etapas oficiales × 50 puntos)
- **Puntuación máxima incluyendo prueba**: 250 puntos (5 etapas × 50 puntos)

---

## 3. Requisitos Funcionales

### 3.1 Módulo de Participantes

#### RF-001: Registro de Participantes
- Campos requeridos:
  - Nombre completo
  - DNI/Documento (único)
  - Categoría (Light/Heavy)
  - Club/Institución (opcional)
  - Teléfono (opcional)
  - Email (opcional)
- Validaciones:
  - DNI único (no duplicados)
  - Nombre no vacío
  - Categoría obligatoria

#### RF-002: Listado de Participantes
- Vista de tabla con todos los participantes
- Filtrado por categoría
- Búsqueda por nombre o DNI
- Ordenamiento por nombre/categoría

#### RF-003: Edición de Participantes
- Modificar datos de participantes existentes
- No permitir cambio de categoría si ya tiene puntuaciones cargadas

#### RF-004: Eliminación de Participantes
- Eliminar participante (con confirmación)
- Eliminar también sus puntuaciones asociadas

### 3.2 Módulo de Puntuaciones

#### RF-005: Carga de Puntuaciones
- Selección de participante
- Selección de etapa (Prueba, 1, 2, 3, 4)
- Ingreso de 5 disparos individuales (0-10 puntos cada uno)
- Registro de cantidad de "X" (centros)
- Cálculo automático del subtotal de etapa (máximo 50)
- Indicador visual si es etapa de prueba (no puntúa)
- Validación: no permitir cargar misma etapa dos veces

#### RF-006: Visualización de Puntuaciones
- Vista por participante con todas sus etapas
- Vista por etapa con todos los participantes
- Mostrar subtotales y total acumulado

#### RF-007: Edición de Puntuaciones
- Modificar puntuaciones ya cargadas
- Recálculo automático de totales

#### RF-008: Historial de Disparos
- Registro individual de cada disparo
- Visualización detallada de la serie de 5 disparos

### 3.3 Módulo de Clasificación y Podio

#### RF-009: Tabla de Clasificación en Tiempo Real
- Ranking actualizado automáticamente
- Separado por categoría (Light/Heavy)
- Mostrar: posición, nombre, puntuación total, X totales
- Criterio de ordenamiento:
  1. Mayor puntuación total
  2. En caso de empate: mayor cantidad de X

#### RF-010: Generación de Podio
- Top 3 por categoría Light
- Top 3 por categoría Heavy
- Visualización destacada con medallas (Oro, Plata, Bronce)
- Mostrar estadísticas del podio

#### RF-011: Exportación de Resultados
- Generar reporte final en el Excel
- Incluir clasificación completa
- Incluir podios

### 3.4 Módulo de Persistencia

#### RF-012: Guardado en Excel
- Archivo: `torneo_tiro.xlsx` en el directorio de la aplicación
- Hojas del Excel:
  - `Participantes`: datos de todos los participantes
  - `Puntuaciones`: todas las puntuaciones por etapa
  - `Clasificacion_Light`: ranking categoría Light
  - `Clasificacion_Heavy`: ranking categoría Heavy
- Guardado automático en cada operación

#### RF-013: Carga desde Excel
- Al iniciar la aplicación, cargar datos existentes del Excel
- Si no existe el archivo, crear uno nuevo vacío

#### RF-014: Backup
- Opción de crear copia de seguridad del Excel con timestamp

---

## 4. Requisitos No Funcionales

### RNF-001: Rendimiento
- Tiempo de carga inicial < 2 segundos
- Operaciones de guardado/lectura < 500ms

### RNF-002: Usabilidad
- Interfaz intuitiva y limpia
- Navegación clara entre módulos
- Mensajes de confirmación para acciones destructivas
- Feedback visual en operaciones (loading, success, error)

### RNF-003: Compatibilidad
- Navegadores modernos (Chrome, Firefox, Edge)
- Resolución mínima: 1024x768

### RNF-004: Datos
- Sin conexión a internet requerida
- Todos los datos locales en el Excel

---

## 5. Estructura de Datos

### 5.1 Modelo de Participante
```typescript
interface Participante {
  id: string;                    // UUID generado
  nombre: string;                // Nombre completo
  dni: string;                   // Documento único
  categoria: 'light' | 'heavy';  // Categoría del torneo
  club?: string;                 // Club/Institución (opcional)
  telefono?: string;             // Teléfono (opcional)
  email?: string;                // Email (opcional)
  fechaRegistro: string;         // ISO date string
}
```

### 5.2 Modelo de Puntuación
```typescript
interface Puntuacion {
  id: string;                              // UUID generado
  participanteId: string;                  // Referencia al participante
  etapa: 'prueba' | 1 | 2 | 3 | 4;        // Tipo de etapa
  disparos: number[];                      // Array de 5 disparos (0-10)
  cantidadX: number;                       // Cantidad de centros (X)
  subtotal: number;                        // Suma de los 5 disparos
  fechaCarga: string;                      // ISO date string
}
```

### 5.3 Modelo de Clasificación
```typescript
interface Clasificacion {
  posicion: number;
  participanteId: string;
  nombre: string;
  categoria: 'light' | 'heavy';
  puntuacionTotal: number;           // Solo etapas 1-4 (máx 200)
  puntuacionPrueba: number | null;   // Etapa prueba (referencia)
  totalX: number;                    // X de etapas 1-4
  xPrueba: number | null;            // X de etapa prueba
  etapasCompletadas: number;         // De las 4 oficiales
  puntuacionesPorEtapa: {
    prueba: number | null;
    etapa1: number | null;
    etapa2: number | null;
    etapa3: number | null;
    etapa4: number | null;
  };
}
```

---

## 6. Wireframes / Estructura de Pantallas

### 6.1 Layout Principal
```
┌─────────────────────────────────────────────────────┐
│  🎯 TORNEO DE TIRO CON PEDANAS                      │
├─────────────────────────────────────────────────────┤
│  [Participantes] [Puntuaciones] [Clasificación]     │
├─────────────────────────────────────────────────────┤
│                                                     │
│              CONTENIDO DINÁMICO                     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### 6.2 Pantalla de Participantes
```
┌─────────────────────────────────────────────────────┐
│  GESTIÓN DE PARTICIPANTES                           │
│  [+ Nuevo Participante]                             │
├─────────────────────────────────────────────────────┤
│  Filtrar: [Todos ▼] [🔍 Buscar...]                 │
├─────────────────────────────────────────────────────┤
│  Nombre         │ DNI      │ Categoría │ Acciones  │
│  ───────────────┼──────────┼───────────┼─────────  │
│  Juan Pérez     │ 12345678 │ 🔵 Light  │ ✏️ 🗑️    │
│  María García   │ 87654321 │ 🔴 Heavy  │ ✏️ 🗑️    │
└─────────────────────────────────────────────────────┘
```

### 6.3 Pantalla de Carga de Puntuaciones
```
┌─────────────────────────────────────────────────────┐
│  CARGAR PUNTUACIÓN                                  │
├─────────────────────────────────────────────────────┤
│  Participante: [Seleccionar... ▼]                   │
│  Etapa:        [Prueba - 10m (no puntúa) ▼]        │
├─────────────────────────────────────────────────────┤
│  DISPAROS (ingrese puntuación 0-10):                │
│  ┌─────┬─────┬─────┬─────┬─────┐                   │
│  │  1  │  2  │  3  │  4  │  5  │                   │
│  ├─────┼─────┼─────┼─────┼─────┤                   │
│  │ [_] │ [_] │ [_] │ [_] │ [_] │                   │
│  └─────┴─────┴─────┴─────┴─────┘                   │
│                                                     │
│  Cantidad de X (centros): [_]                       │
│  Subtotal: 0 / 50                                   │
│                                                     │
│  ⚠️ Esta etapa es de prueba, no suma al total      │
│                                                     │
│  [Guardar Puntuación]                               │
└─────────────────────────────────────────────────────┘
```

### 6.4 Pantalla de Clasificación
```
┌─────────────────────────────────────────────────────────────────┐
│  CLASIFICACIÓN DEL TORNEO                                       │
├─────────────────────────────────────────────────────────────────┤
│  [🔵 Light] [🔴 Heavy]                                          │
├─────────────────────────────────────────────────────────────────┤
│  Pos │ Nombre        │ Prueba │ E1 │ E2 │ E3 │ E4 │Total│  X  │
│  ────┼───────────────┼────────┼────┼────┼────┼────┼─────┼─────│
│  🥇1 │ Juan Pérez    │  (45)  │ 48 │ 47 │ 46 │ 49 │ 190 │ 12  │
│  🥈2 │ Carlos López  │  (42)  │ 46 │ 45 │ 48 │ 47 │ 186 │ 10  │
│  🥉3 │ Ana Martínez  │  (40)  │ 45 │ 46 │ 45 │ 46 │ 182 │  8  │
│  ────┼───────────────┼────────┼────┼────┼────┼────┼─────┼─────│
│   4  │ Pedro Sánchez │  (38)  │ 44 │ 43 │ 45 │ 44 │ 176 │  7  │
│   5  │ Laura Gómez   │  (41)  │ 42 │ 44 │ 43 │ 42 │ 171 │  6  │
└─────────────────────────────────────────────────────────────────┘
  * La columna Prueba es solo referencia, no suma al Total
```

### 6.5 Pantalla de Podio Final
```
┌─────────────────────────────────────────────────────┐
│              🏆 PODIO FINAL 🏆                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│     CATEGORÍA LIGHT (.22 LR)                        │
│          ┌─────────┐                                │
│          │   🥇    │                                │
│     ┌────┤ 1° JUAN ├────┐                          │
│     │ 🥈 │  190pts │ 🥉 │                          │
│     │2°  └─────────┘ 3° │                          │
│     │CARLOS       ANA   │                          │
│     │ 186pts    182pts  │                          │
│     └───────────────────┘                          │
│                                                     │
│     CATEGORÍA HEAVY (.380 - .45 ACP)               │
│          ┌─────────┐                                │
│          │   🥇    │                                │
│     ┌────┤ 1° LUIS ├────┐                          │
│     │ 🥈 │  195pts │ 🥉 │                          │
│     │2°  └─────────┘ 3° │                          │
│     │MARIO       ROSA   │                          │
│     │ 192pts    188pts  │                          │
│     └───────────────────┘                          │
│                                                     │
│  * Puntuación máxima posible: 200 pts (4 etapas)   │
│                                                     │
│  [Exportar Resultados]                              │
└─────────────────────────────────────────────────────┘
```

---

## 7. Estructura del Archivo Excel

### 7.1 Hoja "Participantes"
| ID | Nombre | DNI | Categoría | Club | Teléfono | Email | FechaRegistro |
|----|--------|-----|-----------|------|----------|-------|---------------|

### 7.2 Hoja "Puntuaciones"
| ID | ParticipanteID | Etapa | D1 | D2 | D3 | D4 | D5 | CantidadX | Subtotal | FechaCarga |
|----|----------------|-------|----|----|----|----|-----|-----------|----------|------------|

**Nota**: La columna "Etapa" puede contener: "prueba", "1", "2", "3", "4"

### 7.3 Hoja "Clasificacion_Light"
| Posición | Nombre | DNI | Prueba | Etapa1 | Etapa2 | Etapa3 | Etapa4 | Total | TotalX |
|----------|--------|-----|--------|--------|--------|--------|--------|-------|--------|

### 7.4 Hoja "Clasificacion_Heavy"
| Posición | Nombre | DNI | Prueba | Etapa1 | Etapa2 | Etapa3 | Etapa4 | Total | TotalX |
|----------|--------|-----|--------|--------|--------|--------|--------|-------|--------|

**Nota**: La columna "Total" solo suma Etapa1-4 (máximo 200 puntos). "Prueba" es solo referencia.

---

## 8. Estructura del Proyecto

```
torneo-tiro-app/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Navigation.tsx
│   │   │   └── Layout.tsx
│   │   ├── participantes/
│   │   │   ├── ParticipantesList.tsx
│   │   │   ├── ParticipanteForm.tsx
│   │   │   └── ParticipanteCard.tsx
│   │   ├── puntuaciones/
│   │   │   ├── PuntuacionForm.tsx
│   │   │   ├── PuntuacionesList.tsx
│   │   │   ├── DisparosInput.tsx
│   │   │   └── PuntuacionDetalle.tsx
│   │   ├── clasificacion/
│   │   │   ├── TablaClasificacion.tsx
│   │   │   ├── Podio.tsx
│   │   │   └── MedallaIcon.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Select.tsx
│   │       ├── Modal.tsx
│   │       ├── Table.tsx
│   │       └── Alert.tsx
│   ├── hooks/
│   │   ├── useParticipantes.ts
│   │   ├── usePuntuaciones.ts
│   │   ├── useClasificacion.ts
│   │   └── useExcel.ts
│   ├── services/
│   │   └── excelService.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── calculations.ts
│   │   └── validations.ts
│   ├── context/
│   │   └── TorneoContext.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── data/
│   └── torneo_tiro.xlsx        # Archivo de datos
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## 9. Flujos de Usuario

### 9.1 Flujo: Registrar Nuevo Participante
1. Usuario navega a "Participantes"
2. Click en "Nuevo Participante"
3. Completa formulario (nombre, DNI, categoría)
4. Click "Guardar"
5. Sistema valida datos
6. Sistema guarda en Excel
7. Sistema muestra mensaje de éxito
8. Participante aparece en la lista

### 9.2 Flujo: Cargar Puntuación
1. Usuario navega a "Puntuaciones"
2. Selecciona participante del dropdown
3. Selecciona etapa disponible
4. Ingresa los 5 disparos (0-10 cada uno)
5. Ingresa cantidad de X
6. Sistema calcula subtotal automáticamente
7. Click "Guardar"
8. Sistema guarda en Excel
9. Sistema actualiza clasificación

### 9.3 Flujo: Ver Podio Final
1. Usuario navega a "Clasificación"
2. Click en "Ver Podio"
3. Sistema verifica que todas las etapas estén completas
4. Sistema muestra podio con top 3 de cada categoría
5. Usuario puede exportar resultados

---

## 10. Validaciones y Reglas de Negocio

### 10.1 Participantes
- DNI debe ser único en todo el sistema
- No se puede eliminar participante con puntuaciones cargadas (debe eliminar puntuaciones primero)
- No se puede cambiar categoría si tiene puntuaciones

### 10.2 Puntuaciones
- Cada disparo debe estar entre 0 y 10
- Cada etapa tiene exactamente 5 disparos
- Cantidad de X no puede ser mayor a la cantidad de disparos con valor 10
- No se puede cargar dos veces la misma etapa para el mismo participante
- Subtotal se calcula automáticamente (máximo 50 por etapa)
- La etapa de prueba se registra pero NO suma al total de clasificación

### 10.3 Clasificación
- Ordenamiento primario: mayor puntuación total (solo etapas 1-4)
- Ordenamiento secundario (desempate): mayor cantidad de X (solo etapas 1-4)
- Solo participantes con al menos 1 etapa oficial (1-4) cargada aparecen en clasificación
- La etapa de prueba se muestra como referencia pero NO afecta la posición

---

## 11. Mensajes de Error y Confirmación

| Código | Tipo | Mensaje |
|--------|------|---------|
| E001 | Error | "El DNI ingresado ya existe en el sistema" |
| E002 | Error | "Debe completar todos los campos obligatorios" |
| E003 | Error | "El participante ya tiene puntuación en esta etapa" |
| E004 | Error | "Los disparos deben estar entre 0 y 10" |
| E005 | Error | "La cantidad de X no puede ser mayor a los disparos con 10 puntos" |
| E006 | Error | "No se puede eliminar participante con puntuaciones cargadas" |
| C001 | Confirmación | "¿Está seguro de eliminar este participante?" |
| C002 | Confirmación | "¿Está seguro de eliminar esta puntuación?" |
| S001 | Éxito | "Participante registrado correctamente" |
| S002 | Éxito | "Puntuación guardada correctamente" |
| S003 | Éxito | "Datos exportados correctamente" |

---

## 12. Criterios de Aceptación

### CA-001: Gestión de Participantes
- [ ] Puedo registrar un participante con nombre, DNI y categoría
- [ ] El sistema rechaza DNI duplicados
- [ ] Puedo ver lista de todos los participantes
- [ ] Puedo filtrar participantes por categoría
- [ ] Puedo editar datos de un participante
- [ ] Puedo eliminar un participante sin puntuaciones

### CA-002: Gestión de Puntuaciones
- [ ] Puedo cargar puntuación seleccionando participante y etapa
- [ ] Puedo seleccionar la etapa de prueba o las etapas 1-4
- [ ] Puedo ingresar 5 disparos individualmente (0-10 cada uno)
- [ ] El sistema calcula el subtotal automáticamente (máx 50)
- [ ] El sistema no permite cargar la misma etapa dos veces
- [ ] Puedo editar una puntuación existente
- [ ] La etapa de prueba se muestra pero no afecta clasificación

### CA-003: Clasificación y Podio
- [ ] Veo clasificación actualizada por categoría
- [ ] Los empates se resuelven por cantidad de X
- [ ] Puedo ver el podio con los 3 primeros de cada categoría
- [ ] El podio muestra nombre, puntuación y cantidad de X

### CA-004: Persistencia
- [ ] Los datos se guardan en archivo Excel
- [ ] Al recargar la aplicación, los datos persisten
- [ ] El Excel tiene las hojas especificadas en el PRD

---

## 13. Glosario

| Término | Definición |
|---------|------------|
| **Pedana** | Plataforma o puesto de tiro desde donde dispara el tirador |
| **Light** | Categoría para armas calibre .22 LR |
| **Heavy** | Categoría para armas de calibres mayores (.380 a .45 ACP) |
| **X** | Disparo en el centro exacto del blanco (vale 10 puntos + marca para desempate) |
| **Blanco Internacional** | Blanco oficial con 10 anillos concéntricos numerados del 1 al 10 |
| **Etapa de Prueba** | Primera etapa del torneo que sirve como calentamiento y NO puntúa para la clasificación |
| **Etapa Oficial** | Etapas 1-4 que sí puntúan para la clasificación y el podio |
| **Serie** | Conjunto de 5 disparos en una etapa |

---

## 14. Anexo: Dependencias del Proyecto

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.x",
    "xlsx": "^0.18.5",
    "uuid": "^9.0.0",
    "file-saver": "^2.0.5"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/uuid": "^9.0.0",
    "@types/file-saver": "^2.0.5",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.3.0",
    "typescript": "^5.0.0",
    "vite": "^4.4.0"
  }
}
```
