# CHANGELOG - Torneo de Tiro App

Todos los cambios notables del proyecto serán documentados en este archivo.

---

## [1.0.0] - 2025-12-13

### Agregado

#### Sistema Completo de Gestión de Torneo
- **Módulo de Participantes**
  - Registro de participantes con nombre, DNI (único), categoría, club, teléfono, email
  - Filtrado por categoría (Light/Heavy) y búsqueda por nombre/DNI
  - Edición y eliminación con validaciones
  - Cards visuales con badges de categoría

- **Módulo de Puntuaciones**
  - Registro de 5 disparos por etapa (0-10 puntos cada uno)
  - Etapa de Prueba + 4 etapas oficiales (10m y 15m)
  - Conteo de centros (X) hasta 5 por etapa
  - Cálculo automático de subtotales
  - Filtrado por etapa

- **Módulo de Clasificación**
  - Tabla de posiciones por categoría
  - Sistema de desempate por cantidad de X
  - Podio visual con medallas (oro, plata, bronce)
  - Estadísticas del torneo (participantes, puntuaciones, completos)

- **Gestión de Datos**
  - Persistencia automática en localStorage
  - Exportar a Excel (.xlsx) con 4 hojas: Participantes, Puntuaciones, Clasificación Light, Clasificación Heavy
  - Crear backup con timestamp
  - Restaurar desde backup (importar Excel con overwrite)
  - Reiniciar torneo con opción de backup previo

#### Componentes UI
- Button (primary, secondary, danger, success)
- Input con validación visual
- Select con opciones tipadas
- Modal accesible con focus trap
- Alert (success, error, warning, info)
- Table genérica
- Toast notifications
- Skeleton loaders
- Tooltips con 4 posiciones
- MedallaIcon con gradientes SVG

#### Arquitectura
- React Context API para estado global (TorneoContext)
- Custom hooks especializados:
  - `useParticipantes()` - Gestión de participantes con búsqueda/filtrado
  - `usePuntuaciones()` - Gestión de puntuaciones con etapas disponibles
  - `useClasificacion()` - Rankings con estadísticas extendidas
  - `useExcel()` - Operaciones de importación/exportación
- Validaciones completas en `validations.ts`
- Cálculos puros en `calculations.ts`
- Servicio Excel con SheetJS

#### UI/UX
- Diseño responsive (mobile-first)
- Animaciones CSS (fadeIn, scaleIn, slideIn, toastSlideIn)
- Navegación con React Router (4 páginas)
- Accesibilidad: ARIA labels, roles, navegación por teclado
- Favicon emoji y título descriptivo

### Dependencias
- React 19.2.0
- TypeScript 5.9.3
- Vite 7.2.4
- Tailwind CSS 4.1.18
- react-router-dom
- xlsx (SheetJS)
- uuid
- file-saver

---

## [0.1.0] - 2025-12-13

### Agregado
- Proyecto inicial creado con Vite + React + TypeScript
- Configuración de Tailwind CSS v4 con plugin @tailwindcss/vite
- Estructura de carpetas del proyecto
- Colores personalizados para categorías (Light azul, Heavy rojo)
- Documentación inicial (PROGRESS.md, CHANGELOG.md)

---

## Convenciones

### Tipos de Cambios
- **Agregado** - Nueva funcionalidad
- **Cambiado** - Cambios en funcionalidad existente
- **Deprecado** - Funcionalidad que será removida
- **Removido** - Funcionalidad eliminada
- **Arreglado** - Corrección de bugs
- **Seguridad** - Vulnerabilidades corregidas
