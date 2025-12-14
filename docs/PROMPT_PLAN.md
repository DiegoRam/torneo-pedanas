# PROMPT PLAN - Sistema de Torneo de Tiro con Pedanas
## Para ejecutar con Claude Code

---

## 📋 INSTRUCCIONES DE USO

Este documento contiene una serie de prompts secuenciales para construir la aplicación paso a paso con Claude Code. Ejecuta cada prompt en orden y espera a que Claude Code complete cada tarea antes de pasar a la siguiente.

---

## 🚀 FASE 1: SETUP INICIAL DEL PROYECTO

### Prompt 1.1 - Crear estructura del proyecto

```
Crea un nuevo proyecto React con Vite y TypeScript para una aplicación de gestión de torneos de tiro. 

Ejecuta los siguientes comandos:
1. npm create vite@latest torneo-tiro-app -- --template react-ts
2. cd torneo-tiro-app
3. npm install
4. npm install react-router-dom xlsx uuid file-saver
5. npm install -D @types/uuid @types/file-saver tailwindcss postcss autoprefixer
6. npx tailwindcss init -p

Después de instalar, configura Tailwind CSS en los archivos necesarios.
```

### Prompt 1.2 - Configurar Tailwind CSS

```
Configura Tailwind CSS para el proyecto:

1. Actualiza tailwind.config.js con el contenido adecuado para incluir todos los archivos tsx/ts
2. Reemplaza el contenido de src/index.css con las directivas de Tailwind (@tailwind base, components, utilities)
3. Agrega algunos estilos base personalizados para la aplicación (colores para las categorías Light=azul y Heavy=rojo)
```

### Prompt 1.3 - Crear estructura de carpetas

```
Crea la siguiente estructura de carpetas dentro de src/:

src/
├── components/
│   ├── layout/
│   ├── participantes/
│   ├── puntuaciones/
│   ├── clasificacion/
│   └── ui/
├── hooks/
├── services/
├── types/
├── utils/
└── context/

También crea la carpeta 'data/' en la raíz del proyecto para el archivo Excel.
```

---

## 🚀 FASE 2: TIPOS Y MODELOS DE DATOS

### Prompt 2.1 - Definir tipos TypeScript

```
Crea el archivo src/types/index.ts con las siguientes interfaces y tipos:

1. Participante: id (string), nombre (string), dni (string), categoria ('light' | 'heavy'), club (opcional), telefono (opcional), email (opcional), fechaRegistro (string)

2. Puntuacion: id (string), participanteId (string), etapa ('prueba'|1|2|3|4), disparos (array de 5 números), cantidadX (number), subtotal (number), fechaCarga (string)

3. Clasificacion: posicion (number), participanteId (string), nombre (string), categoria ('light'|'heavy'), puntuacionTotal (number - solo etapas 1-4), puntuacionPrueba (number|null), totalX (number - solo etapas 1-4), xPrueba (number|null), etapasCompletadas (number - de las 4 oficiales), puntuacionesPorEtapa (objeto con prueba y etapa1-4 que pueden ser number o null)

4. Tipos auxiliares: Categoria = 'light' | 'heavy', Etapa = 'prueba' | 1 | 2 | 3 | 4

5. Constantes: ETAPAS_INFO con información de cada etapa (id, distancia en metros, nombre, puntua: boolean)
   - prueba: 10m, "Prueba", puntua: false
   - 1: 10m, "Etapa 1", puntua: true
   - 2: 10m, "Etapa 2", puntua: true
   - 3: 15m, "Etapa 3", puntua: true
   - 4: 15m, "Etapa 4", puntua: true
```

---

## 🚀 FASE 3: SERVICIO DE EXCEL

### Prompt 3.1 - Crear servicio de Excel

```
Crea el archivo src/services/excelService.ts que maneje toda la interacción con el archivo Excel.

Debe incluir las siguientes funciones:

1. initializeExcel(): Crear archivo Excel con las 4 hojas vacías si no existe (Participantes, Puntuaciones, Clasificacion_Light, Clasificacion_Heavy)

2. loadParticipantes(): Cargar todos los participantes desde la hoja Participantes

3. saveParticipante(participante): Agregar un participante nuevo

4. updateParticipante(participante): Actualizar participante existente

5. deleteParticipante(id): Eliminar participante por ID

6. loadPuntuaciones(): Cargar todas las puntuaciones

7. savePuntuacion(puntuacion): Guardar nueva puntuación

8. updatePuntuacion(puntuacion): Actualizar puntuación existente

9. deletePuntuacion(id): Eliminar puntuación

10. updateClasificacion(categoria, clasificaciones): Actualizar hoja de clasificación

11. exportToExcel(): Generar y descargar el archivo Excel completo

Usa la librería 'xlsx' para leer/escribir. El archivo debe guardarse como 'torneo_tiro.xlsx' en la carpeta data/.

IMPORTANTE: Como es una app web cliente, guarda los datos en localStorage como backup y permite descargar/cargar el Excel manualmente.
```

---

## 🚀 FASE 4: UTILIDADES Y CÁLCULOS

### Prompt 4.1 - Crear funciones de utilidad

```
Crea el archivo src/utils/calculations.ts con las siguientes funciones:

1. calcularSubtotal(disparos: number[]): number - Suma los 5 disparos (máx 50)
2. validarDisparos(disparos: number[]): boolean - Verifica que sean 5 disparos y cada uno esté entre 0 y 10
3. validarCantidadX(cantidadX: number, disparos: number[]): boolean - Verifica que X no sea mayor que los disparos con valor 10
4. calcularPuntuacionTotal(puntuaciones: Puntuacion[]): number - Suma subtotales solo de etapas 1-4 (ignora prueba)
5. calcularTotalX(puntuaciones: Puntuacion[]): number - Suma X solo de etapas 1-4 (ignora prueba)
6. ordenarClasificacion(clasificaciones: Clasificacion[]): Clasificacion[] - Ordena por puntuación total, desempata por X
7. generarClasificacion(participantes: Participante[], puntuaciones: Puntuacion[], categoria: Categoria): Clasificacion[] - Incluye puntuación de prueba como referencia pero no la suma al total
8. esEtapaOficial(etapa: Etapa): boolean - Retorna true si etapa es 1,2,3,4 (no prueba)
```

### Prompt 4.2 - Crear funciones de validación

```
Crea el archivo src/utils/validations.ts con las siguientes funciones:

1. validarParticipante(participante: Partial<Participante>, participantesExistentes: Participante[]): { valid: boolean, errors: string[] }
   - Nombre no vacío
   - DNI no vacío y único
   - Categoría seleccionada

2. validarPuntuacion(puntuacion: Partial<Puntuacion>, puntuacionesExistentes: Puntuacion[]): { valid: boolean, errors: string[] }
   - Participante seleccionado
   - Etapa seleccionada
   - 5 disparos válidos (0-10)
   - Cantidad X válida
   - No duplicar misma etapa para mismo participante

3. validarDNI(dni: string): boolean - Formato válido de DNI
```

---

## 🚀 FASE 5: CONTEXTO GLOBAL

### Prompt 5.1 - Crear Context para el estado global

```
Crea el archivo src/context/TorneoContext.tsx que maneje el estado global de la aplicación usando React Context.

El contexto debe incluir:

Estado:
- participantes: Participante[]
- puntuaciones: Puntuacion[]
- loading: boolean
- error: string | null

Acciones:
- addParticipante(participante)
- updateParticipante(participante)
- deleteParticipante(id)
- addPuntuacion(puntuacion)
- updatePuntuacion(puntuacion)
- deletePuntuacion(id)
- getClasificacion(categoria): Clasificacion[]
- getPodio(categoria): Clasificacion[] (top 3)
- loadData(): cargar datos desde localStorage/Excel
- saveData(): guardar datos
- exportExcel(): descargar Excel

El provider debe cargar los datos al montarse y guardar automáticamente en cada cambio.
```

---

## 🚀 FASE 6: COMPONENTES UI BASE

### Prompt 6.1 - Crear componentes UI reutilizables

```
Crea los siguientes componentes UI en src/components/ui/:

1. Button.tsx - Botón con variantes: primary (azul), secondary (gris), danger (rojo), success (verde). Props: variant, children, onClick, disabled, className, type

2. Input.tsx - Input de texto con label y mensaje de error. Props: label, value, onChange, error, placeholder, type, required, disabled

3. Select.tsx - Select dropdown con label y error. Props: label, value, onChange, options (array de {value, label}), error, placeholder, required, disabled

4. Modal.tsx - Modal overlay con título y contenido. Props: isOpen, onClose, title, children, size (sm, md, lg)

5. Alert.tsx - Mensaje de alerta con variantes: success, error, warning, info. Props: variant, message, onClose

6. Table.tsx - Tabla genérica con headers y filas. Props: headers (string[]), children

Todos los componentes deben usar Tailwind CSS para los estilos.
```

---

## 🚀 FASE 7: COMPONENTES DE LAYOUT

### Prompt 7.1 - Crear layout principal

```
Crea los componentes de layout en src/components/layout/:

1. Header.tsx - Header con logo/título "🎯 TORNEO DE TIRO CON PEDANAS" y botón para exportar Excel

2. Navigation.tsx - Navegación con 3 tabs/links: Participantes, Puntuaciones, Clasificación. Usar react-router-dom para la navegación. El tab activo debe estar destacado.

3. Layout.tsx - Wrapper que incluye Header, Navigation y un contenedor para el contenido dinámico (children). Diseño responsive.

El diseño debe ser limpio, profesional y usar los colores del tema (azul para Light, rojo para Heavy).
```

---

## 🚀 FASE 8: MÓDULO DE PARTICIPANTES

### Prompt 8.1 - Crear componentes de Participantes

```
Crea los componentes para el módulo de participantes en src/components/participantes/:

1. ParticipanteForm.tsx - Formulario para agregar/editar participante
   - Campos: nombre, DNI, categoría (select Light/Heavy), club (opcional)
   - Validación en tiempo real
   - Modo crear y modo editar
   - Props: participante (opcional para edición), onSave, onCancel

2. ParticipanteCard.tsx - Card que muestra info de un participante
   - Muestra: nombre, DNI, categoría (con color), club
   - Botones: Editar, Eliminar
   - Badge de color según categoría

3. ParticipantesList.tsx - Lista/tabla de participantes
   - Filtro por categoría (Todos, Light, Heavy)
   - Buscador por nombre/DNI
   - Botón "Nuevo Participante" que abre modal con formulario
   - Lista de ParticipanteCard o tabla
   - Mensaje si no hay participantes
```

---

## 🚀 FASE 9: MÓDULO DE PUNTUACIONES

### Prompt 9.1 - Crear componente de entrada de disparos

```
Crea el componente src/components/puntuaciones/DisparosInput.tsx

Este componente permite ingresar los 5 disparos de una serie:
- 5 inputs numéricos en fila (o grid responsive)
- Cada input acepta valores 0-10
- Labels "D1" a "D5" sobre cada input
- Suma total mostrada en tiempo real (máximo 50)
- Validación visual (rojo si inválido)
- Props: disparos (number[]), onChange, disabled

El diseño debe simular visualmente los 5 disparos de la serie.
```

### Prompt 9.2 - Crear formulario de puntuación

```
Crea el componente src/components/puntuaciones/PuntuacionForm.tsx

Formulario completo para cargar puntuación:
1. Select de participante (filtrado por los que tienen etapas disponibles)
2. Select de etapa (Prueba, Etapa 1, 2, 3, 4 - solo mostrar etapas no completadas por ese participante)
3. Información de la etapa seleccionada (distancia, si puntúa o no)
4. Componente DisparosInput para los 5 disparos
5. Input para cantidad de X (centros)
6. Subtotal calculado automáticamente (mostrado en grande, máx 50)
7. Si es etapa de prueba, mostrar aviso: "⚠️ Esta etapa es de prueba, no suma al total"
8. Botones Guardar y Cancelar

Mostrar advertencias si el participante ya completó todas las etapas.
Props: puntuacion (opcional para edición), onSave, onCancel
```

### Prompt 9.3 - Crear lista de puntuaciones

```
Crea el componente src/components/puntuaciones/PuntuacionesList.tsx

Vista de todas las puntuaciones:
1. Tabs o filtro por etapa (Todas, Etapa 1, 2, 3, 4)
2. Tabla con columnas: Participante, Categoría, Etapa, Disparos (resumido), X, Subtotal, Acciones
3. Botón para agregar nueva puntuación (abre modal)
4. Opciones de editar/eliminar cada puntuación
5. Ordenamiento por subtotal descendente

También crear PuntuacionDetalle.tsx que muestre el desglose de los 5 disparos en un modal.
```

---

## 🚀 FASE 10: MÓDULO DE CLASIFICACIÓN

### Prompt 10.1 - Crear tabla de clasificación

```
Crea el componente src/components/clasificacion/TablaClasificacion.tsx

Tabla de clasificación por categoría:
1. Tabs para cambiar entre Light y Heavy
2. Tabla con columnas: Posición, Nombre, Prueba (entre paréntesis), E1, E2, E3, E4, Total, X
3. Los 3 primeros con iconos de medalla (🥇🥈🥉)
4. Filas coloreadas para el podio
5. Mostrar "-" en etapas no completadas
6. La columna "Prueba" debe estar en gris/cursiva indicando que es solo referencia
7. Nota al pie: "* La columna Prueba es solo referencia, no suma al Total"
8. Actualización en tiempo real

Props: categoria
```

### Prompt 10.2 - Crear componente de Podio

```
Crea el componente src/components/clasificacion/Podio.tsx

Visualización del podio final con estilo de podio deportivo:
1. Diseño visual tipo podio (2° - 1° - 3°)
2. Sección para Light y sección para Heavy
3. Cada posición muestra: posición con medalla, nombre, puntuación total (máx 200), cantidad de X
4. Nota indicando "Puntuación máxima posible: 200 pts (4 etapas oficiales)"
5. Animación o estilo destacado
6. Botón para exportar resultados

También crear MedallaIcon.tsx que renderice el emoji o SVG de medalla según la posición.
```

---

## 🚀 FASE 11: PÁGINAS Y RUTAS

### Prompt 11.1 - Crear páginas principales

```
Crea las páginas principales en src/pages/:

1. ParticipantesPage.tsx - Página que usa ParticipantesList
2. PuntuacionesPage.tsx - Página que usa PuntuacionesList y PuntuacionForm
3. ClasificacionPage.tsx - Página con tabs para TablaClasificacion y Podio
4. HomePage.tsx - Dashboard con resumen: total participantes por categoría, etapas completadas, acceso rápido a las secciones

Cada página debe estar envuelta en el Layout.
```

### Prompt 11.2 - Configurar React Router

```
Actualiza src/App.tsx para configurar React Router con las siguientes rutas:

- / : HomePage (dashboard)
- /participantes : ParticipantesPage
- /puntuaciones : PuntuacionesPage
- /clasificacion : ClasificacionPage

Envolver toda la app en TorneoProvider.
Usar BrowserRouter, Routes y Route.
```

---

## 🚀 FASE 12: HOOKS PERSONALIZADOS

### Prompt 12.1 - Crear custom hooks

```
Crea los siguientes hooks personalizados en src/hooks/:

1. useParticipantes.ts
   - Usa el contexto de Torneo
   - Retorna: participantes, addParticipante, updateParticipante, deleteParticipante, getParticipanteById, filterByCategoria, searchParticipantes

2. usePuntuaciones.ts
   - Usa el contexto de Torneo
   - Retorna: puntuaciones, addPuntuacion, updatePuntuacion, deletePuntuacion, getPuntuacionesByParticipante, getPuntuacionesByEtapa, getEtapasDisponibles(participanteId)

3. useClasificacion.ts
   - Usa el contexto de Torneo
   - Retorna: getClasificacion(categoria), getPodio(categoria), getEstadisticas()

4. useExcel.ts
   - Maneja importar/exportar Excel
   - Retorna: exportarExcel, importarExcel, loading, error
```

---

## 🚀 FASE 13: INTEGRACIÓN FINAL

### Prompt 13.1 - Conectar todo y probar

```
Realiza la integración final:

1. Verifica que el TorneoContext se inicializa correctamente
2. Conecta todos los componentes con sus hooks correspondientes
3. Implementa el guardado automático en localStorage
4. Implementa la función de exportar a Excel (descarga del archivo)
5. Implementa la función de importar desde Excel (carga de archivo)
6. Agrega toasts o alertas para feedback de operaciones
7. Maneja estados de loading y error en la UI

Prueba el flujo completo:
- Agregar participantes de ambas categorías
- Cargar puntuaciones por etapa
- Verificar clasificación
- Exportar Excel
```

### Prompt 13.2 - Pulir UI y UX

```
Mejoras finales de UI/UX:

1. Agregar confirmaciones para eliminar (modal de confirmación)
2. Agregar animaciones sutiles (transiciones Tailwind)
3. Hacer el diseño completamente responsive
4. Agregar tooltips donde sea útil
5. Mejorar feedback visual de validaciones
6. Agregar skeleton loaders para estados de carga
7. Verificar accesibilidad básica (labels, contraste)
8. Agregar favicon y título apropiados
```

---

## 🚀 FASE 14: DOCUMENTACIÓN Y FINALIZACIÓN

### Prompt 14.1 - Crear README

```
Crea un README.md completo para el proyecto con:

1. Título y descripción del proyecto
2. Screenshots o mockups de la interfaz
3. Características principales
4. Requisitos previos (Node.js)
5. Instrucciones de instalación (npm install)
6. Instrucciones de ejecución (npm run dev)
7. Estructura del proyecto
8. Cómo usar la aplicación (flujo básico)
9. Información sobre el archivo Excel generado
10. Tecnologías utilizadas
11. Notas sobre el sistema de puntuación internacional
```

### Prompt 14.2 - Testing manual

```
Crea una lista de pruebas manuales para verificar la aplicación:

1. Crear 3 participantes Light y 3 Heavy
2. Cargar la etapa de prueba para al menos 2 participantes y verificar que NO afecta clasificación
3. Cargar las 4 etapas oficiales para al menos 2 participantes de cada categoría
4. Verificar que cada etapa permite ingresar exactamente 5 disparos (0-10)
5. Verificar que la clasificación muestra la prueba como referencia pero el total solo suma etapas 1-4
6. Verificar que el máximo posible es 200 puntos (4 etapas × 50 puntos)
7. Probar el desempate por cantidad de X
8. Verificar el podio de ambas categorías
9. Exportar el Excel y verificar que contiene todos los datos con la estructura correcta
10. Recargar la página y verificar persistencia de datos
11. Probar validaciones (DNI duplicado, disparos inválidos > 10, etc.)
12. Probar eliminación de participante y puntuaciones
13. Verificar responsive en móvil

Ejecuta cada prueba y reporta si hay errores.
```

---

## 📝 NOTAS ADICIONALES

### Manejo de Excel en navegador

Como la aplicación corre en el navegador, no puede escribir directamente en el sistema de archivos. La estrategia es:

1. **Persistencia primaria**: localStorage del navegador
2. **Exportar**: Generar y descargar archivo .xlsx con la librería xlsx
3. **Importar**: Permitir al usuario cargar un archivo .xlsx para recuperar datos

### Flujo recomendado para el usuario

1. Usar la app normalmente (datos en localStorage)
2. Al finalizar sesión, exportar Excel como backup
3. Si cambia de computadora, importar el Excel guardado

### Consideraciones de seguridad

- La app es 100% local, no hay backend
- Los datos solo existen en el navegador del usuario
- Recordar exportar periódicamente para no perder datos

---

## ✅ CHECKLIST FINAL

- [ ] Proyecto creado con Vite + React + TypeScript
- [ ] Tailwind CSS configurado
- [ ] Tipos TypeScript definidos
- [ ] Servicio de Excel funcionando
- [ ] Context global implementado
- [ ] Componentes UI base creados
- [ ] Layout y navegación funcionando
- [ ] CRUD de participantes completo
- [ ] Carga de puntuaciones funcionando
- [ ] Clasificación calculándose correctamente
- [ ] Podio mostrándose correctamente
- [ ] Exportar/Importar Excel funcionando
- [ ] Persistencia en localStorage funcionando
- [ ] UI responsive
- [ ] README documentado
- [ ] Pruebas manuales pasadas
