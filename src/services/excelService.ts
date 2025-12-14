/**
 * Excel Service for Torneo de Tiro App
 *
 * This service handles data persistence using localStorage as primary storage
 * and provides Excel export/import functionality using the xlsx library.
 *
 * Architecture:
 * - localStorage: Primary persistence for real-time data
 * - Excel: Export/Import for backups and result sharing
 */

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { v4 as uuidv4 } from 'uuid';
import type {
  Participante,
  Puntuacion,
  Clasificacion,
  Categoria,
  Etapa,
  NuevoParticipante,
  ActualizarParticipante,
  NuevaPuntuacion,
  ActualizarPuntuacion,
  PuntuacionesPorEtapa,
  XPorEtapa,
} from '../types';
import { ETAPAS_OFICIALES } from '../types';

// =============================================================================
// CONSTANTS
// =============================================================================

const STORAGE_KEYS = {
  PARTICIPANTES: 'torneo_participantes',
  PUNTUACIONES: 'torneo_puntuaciones',
  INITIALIZED: 'torneo_initialized',
} as const;

const EXCEL_SHEETS = {
  PARTICIPANTES: 'Participantes',
  PUNTUACIONES: 'Puntuaciones',
  CLASIFICACION_LIGHT: 'Clasificacion_Light',
  CLASIFICACION_HEAVY: 'Clasificacion_Heavy',
} as const;

const DEFAULT_FILENAME = 'torneo_tiro.xlsx';

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Parse localStorage data safely
 */
function parseStorageData<T>(key: string, defaultValue: T[]): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    console.error(`Error parsing localStorage key: ${key}`);
    return defaultValue;
  }
}

/**
 * Save data to localStorage
 */
function saveToStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage key: ${key}`, error);
    throw new Error('Error al guardar datos en el almacenamiento local');
  }
}

/**
 * Calculate subtotal from shots array
 */
function calcularSubtotal(disparos: number[]): number {
  return disparos.reduce((sum, d) => sum + d, 0);
}

/**
 * Map Etapa to PuntuacionesPorEtapa key
 */
function etapaToKey(etapa: Etapa): keyof PuntuacionesPorEtapa {
  if (etapa === 'prueba') return 'prueba';
  return `etapa${etapa}` as keyof PuntuacionesPorEtapa;
}

/**
 * Convert Etapa to string for Excel
 */
function etapaToString(etapa: Etapa): string {
  return etapa === 'prueba' ? 'prueba' : String(etapa);
}

/**
 * Parse Etapa from Excel string
 */
function parseEtapa(value: string | number): Etapa {
  if (value === 'prueba') return 'prueba';
  const num = typeof value === 'string' ? parseInt(value, 10) : value;
  if (num >= 1 && num <= 4) return num as Etapa;
  throw new Error(`Invalid etapa value: ${value}`);
}

// =============================================================================
// INITIALIZATION
// =============================================================================

/**
 * Initialize the data storage
 * Creates empty arrays in localStorage if not present
 */
export function initializeExcel(): void {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!isInitialized) {
    if (!localStorage.getItem(STORAGE_KEYS.PARTICIPANTES)) {
      saveToStorage(STORAGE_KEYS.PARTICIPANTES, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.PUNTUACIONES)) {
      saveToStorage(STORAGE_KEYS.PUNTUACIONES, []);
    }
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }
}

/**
 * Clear all stored data (useful for testing or reset)
 */
export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEYS.PARTICIPANTES);
  localStorage.removeItem(STORAGE_KEYS.PUNTUACIONES);
  localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
  initializeExcel();
}

// =============================================================================
// PARTICIPANTES CRUD
// =============================================================================

/**
 * Load all participants from storage
 */
export function loadParticipantes(): Participante[] {
  return parseStorageData<Participante>(STORAGE_KEYS.PARTICIPANTES, []);
}

/**
 * Get a single participant by ID
 */
export function getParticipante(id: string): Participante | undefined {
  const participantes = loadParticipantes();
  return participantes.find((p) => p.id === id);
}

/**
 * Get a participant by DNI
 */
export function getParticipanteByDni(dni: string): Participante | undefined {
  const participantes = loadParticipantes();
  return participantes.find((p) => p.dni === dni);
}

/**
 * Save a new participant
 * @throws Error if DNI already exists
 */
export function saveParticipante(data: NuevoParticipante): Participante {
  const participantes = loadParticipantes();

  // Validate unique DNI
  if (participantes.some((p) => p.dni === data.dni)) {
    throw new Error('El DNI ingresado ya existe en el sistema');
  }

  const newParticipante: Participante = {
    ...data,
    id: uuidv4(),
    fechaRegistro: new Date().toISOString(),
  };

  participantes.push(newParticipante);
  saveToStorage(STORAGE_KEYS.PARTICIPANTES, participantes);

  return newParticipante;
}

/**
 * Update an existing participant
 * @throws Error if participant not found or trying to change categoria with scores
 */
export function updateParticipante(data: ActualizarParticipante): Participante {
  const participantes = loadParticipantes();
  const index = participantes.findIndex((p) => p.id === data.id);

  if (index === -1) {
    throw new Error('Participante no encontrado');
  }

  const existing = participantes[index];

  // Check if trying to change category
  if (data.categoria && data.categoria !== existing.categoria) {
    const puntuaciones = loadPuntuaciones();
    const hasPuntuaciones = puntuaciones.some((p) => p.participanteId === data.id);
    if (hasPuntuaciones) {
      throw new Error('No se puede cambiar la categoria si el participante tiene puntuaciones cargadas');
    }
  }

  // Check for duplicate DNI if changing it
  if (data.dni && data.dni !== existing.dni) {
    if (participantes.some((p) => p.dni === data.dni && p.id !== data.id)) {
      throw new Error('El DNI ingresado ya existe en el sistema');
    }
  }

  const updated: Participante = {
    ...existing,
    ...data,
  };

  participantes[index] = updated;
  saveToStorage(STORAGE_KEYS.PARTICIPANTES, participantes);

  return updated;
}

/**
 * Delete a participant
 * @param deletePuntuaciones If true, also delete associated scores
 * @throws Error if participant has scores and deletePuntuaciones is false
 */
export function deleteParticipante(id: string, deletePuntuaciones = false): void {
  const participantes = loadParticipantes();
  const puntuaciones = loadPuntuaciones();

  const hasPuntuaciones = puntuaciones.some((p) => p.participanteId === id);

  if (hasPuntuaciones && !deletePuntuaciones) {
    throw new Error('No se puede eliminar participante con puntuaciones cargadas');
  }

  // Delete associated scores if requested
  if (hasPuntuaciones && deletePuntuaciones) {
    const filteredPuntuaciones = puntuaciones.filter((p) => p.participanteId !== id);
    saveToStorage(STORAGE_KEYS.PUNTUACIONES, filteredPuntuaciones);
  }

  const filteredParticipantes = participantes.filter((p) => p.id !== id);
  saveToStorage(STORAGE_KEYS.PARTICIPANTES, filteredParticipantes);
}

// =============================================================================
// PUNTUACIONES CRUD
// =============================================================================

/**
 * Load all scores from storage
 */
export function loadPuntuaciones(): Puntuacion[] {
  return parseStorageData<Puntuacion>(STORAGE_KEYS.PUNTUACIONES, []);
}

/**
 * Get scores for a specific participant
 */
export function getPuntuacionesByParticipante(participanteId: string): Puntuacion[] {
  const puntuaciones = loadPuntuaciones();
  return puntuaciones.filter((p) => p.participanteId === participanteId);
}

/**
 * Get scores for a specific stage
 */
export function getPuntuacionesByEtapa(etapa: Etapa): Puntuacion[] {
  const puntuaciones = loadPuntuaciones();
  return puntuaciones.filter((p) => p.etapa === etapa);
}

/**
 * Get a specific score by participant and stage
 */
export function getPuntuacion(participanteId: string, etapa: Etapa): Puntuacion | undefined {
  const puntuaciones = loadPuntuaciones();
  return puntuaciones.find((p) => p.participanteId === participanteId && p.etapa === etapa);
}

/**
 * Save a new score
 * @throws Error if score already exists for participant/stage combination
 */
export function savePuntuacion(data: NuevaPuntuacion): Puntuacion {
  const puntuaciones = loadPuntuaciones();

  // Check for duplicate
  const exists = puntuaciones.some(
    (p) => p.participanteId === data.participanteId && p.etapa === data.etapa
  );
  if (exists) {
    throw new Error('El participante ya tiene puntuacion en esta etapa');
  }

  // Validate participant exists
  const participante = getParticipante(data.participanteId);
  if (!participante) {
    throw new Error('Participante no encontrado');
  }

  const newPuntuacion: Puntuacion = {
    ...data,
    id: uuidv4(),
    subtotal: calcularSubtotal(data.disparos),
    fechaCarga: new Date().toISOString(),
  };

  puntuaciones.push(newPuntuacion);
  saveToStorage(STORAGE_KEYS.PUNTUACIONES, puntuaciones);

  return newPuntuacion;
}

/**
 * Update an existing score
 */
export function updatePuntuacion(data: ActualizarPuntuacion): Puntuacion {
  const puntuaciones = loadPuntuaciones();
  const index = puntuaciones.findIndex((p) => p.id === data.id);

  if (index === -1) {
    throw new Error('Puntuacion no encontrada');
  }

  const existing = puntuaciones[index];

  // Recalculate subtotal if disparos changed
  const disparos = data.disparos || existing.disparos;
  const subtotal = calcularSubtotal(disparos);

  const updated: Puntuacion = {
    ...existing,
    ...data,
    disparos,
    subtotal,
  };

  puntuaciones[index] = updated;
  saveToStorage(STORAGE_KEYS.PUNTUACIONES, puntuaciones);

  return updated;
}

/**
 * Delete a score
 */
export function deletePuntuacion(id: string): void {
  const puntuaciones = loadPuntuaciones();
  const filtered = puntuaciones.filter((p) => p.id !== id);
  saveToStorage(STORAGE_KEYS.PUNTUACIONES, filtered);
}

/**
 * Delete all scores for a participant
 */
export function deletePuntuacionesByParticipante(participanteId: string): void {
  const puntuaciones = loadPuntuaciones();
  const filtered = puntuaciones.filter((p) => p.participanteId !== participanteId);
  saveToStorage(STORAGE_KEYS.PUNTUACIONES, filtered);
}

// =============================================================================
// CLASIFICACION
// =============================================================================

/**
 * Generate classification for a specific category
 */
export function generarClasificacion(categoria: Categoria): Clasificacion[] {
  const participantes = loadParticipantes().filter((p) => p.categoria === categoria);
  const puntuaciones = loadPuntuaciones();

  const clasificaciones: Clasificacion[] = participantes.map((participante) => {
    const puntuacionesParticipante = puntuaciones.filter(
      (p) => p.participanteId === participante.id
    );

    // Initialize score breakdown
    const puntuacionesPorEtapa: PuntuacionesPorEtapa = {
      prueba: null,
      etapa1: null,
      etapa2: null,
      etapa3: null,
      etapa4: null,
    };

    const xPorEtapa: XPorEtapa = {
      prueba: null,
      etapa1: null,
      etapa2: null,
      etapa3: null,
      etapa4: null,
    };

    // Fill in scores
    puntuacionesParticipante.forEach((p) => {
      const key = etapaToKey(p.etapa);
      puntuacionesPorEtapa[key] = p.subtotal;
      xPorEtapa[key] = p.cantidadX;
    });

    // Calculate totals (only official stages 1-4)
    let puntuacionTotal = 0;
    let totalX = 0;
    let etapasCompletadas = 0;

    ETAPAS_OFICIALES.forEach((etapa) => {
      const key = etapaToKey(etapa);
      const score = puntuacionesPorEtapa[key];
      const x = xPorEtapa[key];
      if (score !== null) {
        puntuacionTotal += score;
        totalX += x || 0;
        etapasCompletadas++;
      }
    });

    return {
      posicion: 0, // Will be set after sorting
      participanteId: participante.id,
      nombre: participante.nombre,
      categoria: participante.categoria,
      puntuacionTotal,
      puntuacionPrueba: puntuacionesPorEtapa.prueba,
      totalX,
      xPrueba: xPorEtapa.prueba,
      etapasCompletadas,
      puntuacionesPorEtapa,
      xPorEtapa,
    };
  });

  // Sort: by total score (desc), then by X count (desc)
  clasificaciones.sort((a, b) => {
    if (b.puntuacionTotal !== a.puntuacionTotal) {
      return b.puntuacionTotal - a.puntuacionTotal;
    }
    return b.totalX - a.totalX;
  });

  // Assign positions
  clasificaciones.forEach((c, index) => {
    c.posicion = index + 1;
  });

  return clasificaciones;
}

/**
 * Get classification for all categories
 */
export function getClasificacionCompleta(): Record<Categoria, Clasificacion[]> {
  return {
    light: generarClasificacion('light'),
    heavy: generarClasificacion('heavy'),
  };
}

/**
 * Get podium (top 3) for a category
 */
export function getPodio(categoria: Categoria): Clasificacion[] {
  const clasificacion = generarClasificacion(categoria);
  return clasificacion.slice(0, 3);
}

// =============================================================================
// EXCEL EXPORT/IMPORT
// =============================================================================

/**
 * Export all data to Excel file
 */
export function exportToExcel(filename: string = DEFAULT_FILENAME): void {
  const participantes = loadParticipantes();
  const puntuaciones = loadPuntuaciones();
  const clasificacionLight = generarClasificacion('light');
  const clasificacionHeavy = generarClasificacion('heavy');

  // Create workbook
  const wb = XLSX.utils.book_new();

  // Participantes sheet
  const participantesData = participantes.map((p) => ({
    ID: p.id,
    Nombre: p.nombre,
    DNI: p.dni,
    Categoria: p.categoria,
    Club: p.club || '',
    Telefono: p.telefono || '',
    Email: p.email || '',
    FechaRegistro: p.fechaRegistro,
  }));
  const wsParticipantes = XLSX.utils.json_to_sheet(participantesData);
  XLSX.utils.book_append_sheet(wb, wsParticipantes, EXCEL_SHEETS.PARTICIPANTES);

  // Puntuaciones sheet
  const puntuacionesData = puntuaciones.map((p) => ({
    ID: p.id,
    ParticipanteID: p.participanteId,
    Etapa: etapaToString(p.etapa),
    D1: p.disparos[0],
    D2: p.disparos[1],
    D3: p.disparos[2],
    D4: p.disparos[3],
    D5: p.disparos[4],
    CantidadX: p.cantidadX,
    Subtotal: p.subtotal,
    FechaCarga: p.fechaCarga,
  }));
  const wsPuntuaciones = XLSX.utils.json_to_sheet(puntuacionesData);
  XLSX.utils.book_append_sheet(wb, wsPuntuaciones, EXCEL_SHEETS.PUNTUACIONES);

  // Helper function to format classification
  const formatClasificacion = (clasificacion: Clasificacion[]) =>
    clasificacion.map((c) => {
      const participante = getParticipante(c.participanteId);
      return {
        Posicion: c.posicion,
        Nombre: c.nombre,
        DNI: participante?.dni || '',
        Prueba: c.puntuacionPrueba ?? '',
        Etapa1: c.puntuacionesPorEtapa.etapa1 ?? '',
        Etapa2: c.puntuacionesPorEtapa.etapa2 ?? '',
        Etapa3: c.puntuacionesPorEtapa.etapa3 ?? '',
        Etapa4: c.puntuacionesPorEtapa.etapa4 ?? '',
        Total: c.puntuacionTotal,
        TotalX: c.totalX,
      };
    });

  // Clasificacion Light sheet
  const wsClasificacionLight = XLSX.utils.json_to_sheet(formatClasificacion(clasificacionLight));
  XLSX.utils.book_append_sheet(wb, wsClasificacionLight, EXCEL_SHEETS.CLASIFICACION_LIGHT);

  // Clasificacion Heavy sheet
  const wsClasificacionHeavy = XLSX.utils.json_to_sheet(formatClasificacion(clasificacionHeavy));
  XLSX.utils.book_append_sheet(wb, wsClasificacionHeavy, EXCEL_SHEETS.CLASIFICACION_HEAVY);

  // Generate and save file
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  saveAs(blob, filename);
}

/**
 * Create backup with timestamp
 */
export function createBackup(): void {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `torneo_tiro_backup_${timestamp}.xlsx`;
  exportToExcel(filename);
}

/**
 * Import data from Excel file
 * @param file The Excel file to import
 * @param overwrite If true, replace existing data; if false, merge
 */
export async function importFromExcel(file: File, overwrite = false): Promise<{
  participantesImportados: number;
  puntuacionesImportadas: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });

        // Parse Participantes
        const wsParticipantes = wb.Sheets[EXCEL_SHEETS.PARTICIPANTES];
        const participantesRaw = wsParticipantes
          ? XLSX.utils.sheet_to_json<Record<string, unknown>>(wsParticipantes)
          : [];

        const importedParticipantes: Participante[] = participantesRaw.map((row) => ({
          id: String(row.ID || uuidv4()),
          nombre: String(row.Nombre || ''),
          dni: String(row.DNI || ''),
          categoria: (row.Categoria as Categoria) || 'light',
          club: row.Club ? String(row.Club) : undefined,
          telefono: row.Telefono ? String(row.Telefono) : undefined,
          email: row.Email ? String(row.Email) : undefined,
          fechaRegistro: String(row.FechaRegistro || new Date().toISOString()),
        }));

        // Parse Puntuaciones
        const wsPuntuaciones = wb.Sheets[EXCEL_SHEETS.PUNTUACIONES];
        const puntuacionesRaw = wsPuntuaciones
          ? XLSX.utils.sheet_to_json<Record<string, unknown>>(wsPuntuaciones)
          : [];

        const importedPuntuaciones: Puntuacion[] = puntuacionesRaw.map((row) => {
          const disparos: [number, number, number, number, number] = [
            Number(row.D1) || 0,
            Number(row.D2) || 0,
            Number(row.D3) || 0,
            Number(row.D4) || 0,
            Number(row.D5) || 0,
          ];
          return {
            id: String(row.ID || uuidv4()),
            participanteId: String(row.ParticipanteID || ''),
            etapa: parseEtapa(row.Etapa as string | number),
            disparos,
            cantidadX: Number(row.CantidadX) || 0,
            subtotal: Number(row.Subtotal) || calcularSubtotal(disparos),
            fechaCarga: String(row.FechaCarga || new Date().toISOString()),
          };
        });

        if (overwrite) {
          // Replace all data
          saveToStorage(STORAGE_KEYS.PARTICIPANTES, importedParticipantes);
          saveToStorage(STORAGE_KEYS.PUNTUACIONES, importedPuntuaciones);
        } else {
          // Merge data (skip duplicates by ID)
          const existingParticipantes = loadParticipantes();
          const existingPuntuaciones = loadPuntuaciones();

          const existingParticipanteIds = new Set(existingParticipantes.map((p) => p.id));
          const existingPuntuacionIds = new Set(existingPuntuaciones.map((p) => p.id));

          const newParticipantes = importedParticipantes.filter(
            (p) => !existingParticipanteIds.has(p.id)
          );
          const newPuntuaciones = importedPuntuaciones.filter(
            (p) => !existingPuntuacionIds.has(p.id)
          );

          saveToStorage(STORAGE_KEYS.PARTICIPANTES, [...existingParticipantes, ...newParticipantes]);
          saveToStorage(STORAGE_KEYS.PUNTUACIONES, [...existingPuntuaciones, ...newPuntuaciones]);
        }

        resolve({
          participantesImportados: importedParticipantes.length,
          puntuacionesImportadas: importedPuntuaciones.length,
        });
      } catch (error) {
        reject(new Error(`Error al importar archivo Excel: ${error}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'));
    };

    reader.readAsArrayBuffer(file);
  });
}

// =============================================================================
// STATISTICS
// =============================================================================

/**
 * Get tournament statistics
 */
export function getEstadisticas() {
  const participantes = loadParticipantes();
  const puntuaciones = loadPuntuaciones();
  const clasificacionLight = generarClasificacion('light');
  const clasificacionHeavy = generarClasificacion('heavy');

  const participantesCompletos =
    clasificacionLight.filter((c) => c.etapasCompletadas === 4).length +
    clasificacionHeavy.filter((c) => c.etapasCompletadas === 4).length;

  return {
    totalParticipantes: participantes.length,
    participantesLight: participantes.filter((p) => p.categoria === 'light').length,
    participantesHeavy: participantes.filter((p) => p.categoria === 'heavy').length,
    totalPuntuaciones: puntuaciones.length,
    participantesCompletos,
  };
}

// =============================================================================
// DEFAULT EXPORT
// =============================================================================

const excelService = {
  // Initialization
  initializeExcel,
  clearAllData,

  // Participantes
  loadParticipantes,
  getParticipante,
  getParticipanteByDni,
  saveParticipante,
  updateParticipante,
  deleteParticipante,

  // Puntuaciones
  loadPuntuaciones,
  getPuntuacionesByParticipante,
  getPuntuacionesByEtapa,
  getPuntuacion,
  savePuntuacion,
  updatePuntuacion,
  deletePuntuacion,
  deletePuntuacionesByParticipante,

  // Clasificacion
  generarClasificacion,
  getClasificacionCompleta,
  getPodio,

  // Excel
  exportToExcel,
  createBackup,
  importFromExcel,

  // Statistics
  getEstadisticas,
};

export default excelService;
