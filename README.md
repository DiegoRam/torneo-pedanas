# Torneo de Tiro con Pedanas

Aplicacion web local para gestionar torneos de tiro con plataformas (pedanas). Permite registrar participantes, cargar puntuaciones por etapa, y generar clasificaciones automaticas con podio por categoria.

## Caracteristicas

### Gestion de Participantes
- Registro con nombre, DNI (unico), categoria (Light/Heavy)
- Campos opcionales: club, telefono, email
- Busqueda por nombre o DNI
- Filtrado por categoria

### Sistema de Puntuaciones
- **Etapa de Prueba**: 10 metros (no cuenta para clasificacion)
- **Etapas 1-2**: 10 metros (oficiales)
- **Etapas 3-4**: 15 metros (oficiales)
- 5 disparos por etapa (0-10 puntos cada uno)
- Conteo de centros (X) hasta 5 por etapa
- Maximo 50 puntos por etapa, 200 puntos total (etapas oficiales)

### Clasificacion y Podio
- Ranking automatico por categoria (Light y Heavy)
- Desempate por cantidad de X (centros)
- Podio visual con medallas (oro, plata, bronce)
- Estadisticas del torneo

### Gestion de Datos
- Persistencia automatica en localStorage
- Exportar a Excel (.xlsx)
- Crear backup con timestamp
- Restaurar desde backup
- Reiniciar torneo (con opcion de backup previo)

## Instalacion

```bash
# Clonar repositorio
git clone <url-del-repo>
cd torneo-tiro-app

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

## Comandos Disponibles

```bash
npm run dev      # Servidor de desarrollo (http://localhost:5173)
npm run build    # Build de produccion
npm run lint     # Verificar codigo con ESLint
npm run preview  # Previsualizar build de produccion
```

## Estructura del Proyecto

```
src/
├── components/
│   ├── layout/           # Header, Navigation, Layout
│   ├── participantes/    # ParticipanteForm, ParticipanteCard, ParticipantesList
│   ├── puntuaciones/     # PuntuacionForm, PuntuacionesList, DisparosInput
│   ├── clasificacion/    # TablaClasificacion, Podio, MedallaIcon
│   └── ui/               # Button, Input, Select, Modal, Alert, Table, Toast...
├── hooks/                # useParticipantes, usePuntuaciones, useClasificacion, useExcel
├── services/             # excelService.ts (persistencia localStorage + Excel)
├── types/                # Interfaces TypeScript
├── utils/                # calculations.ts, validations.ts
├── context/              # TorneoContext.tsx (estado global)
└── pages/                # HomePage, ParticipantesPage, PuntuacionesPage, ClasificacionPage
```

## Stack Tecnologico

- **React 19** + TypeScript
- **Vite 7** - Build tool
- **Tailwind CSS 4** - Estilos
- **React Router** - Navegacion
- **SheetJS (xlsx)** - Import/Export Excel
- **uuid** - Generacion de IDs
- **file-saver** - Descarga de archivos

## Uso

### Flujo Tipico de un Torneo

1. **Registrar participantes** en la seccion "Participantes"
   - Asignar categoria Light (.22 LR) o Heavy (.380-.45 ACP)

2. **Cargar puntuaciones** en la seccion "Puntuaciones"
   - Comenzar con la etapa de Prueba (no puntua)
   - Continuar con Etapas 1-4

3. **Ver clasificacion** en la seccion "Clasificacion"
   - Tabla de posiciones por categoria
   - Podio con los 3 primeros lugares

4. **Exportar resultados** con el boton "Exportar Excel"

### Gestion de Datos

- **Crear Backup**: Descarga un archivo Excel con todos los datos actuales
- **Restaurar**: Seleccionar un archivo de backup para restaurar el torneo
- **Reiniciar**: Elimina todos los datos (con opcion de crear backup antes)

## Documentacion

- [PRD.md](docs/PRD.md) - Especificacion completa del producto
- [PROGRESS.md](docs/PROGRESS.md) - Progreso de implementacion
- [CHANGELOG.md](docs/CHANGELOG.md) - Historial de cambios
- [PROMPT_PLAN.md](docs/PROMPT_PLAN.md) - Plan de prompts para implementacion

## Licencia

MIT
