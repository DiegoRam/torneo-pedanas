/**
 * Calculation utilities for Torneo de Tiro App
 *
 * Pure functions for score calculations, classification generation,
 * and tournament statistics.
 */

import type {
  Participante,
  Puntuacion,
  Clasificacion,
  Categoria,
  Etapa,
  EtapaOficial,
  Disparos,
  PuntuacionesPorEtapa,
  XPorEtapa,
  PodioEntry,
  EstadisticasTorneo,
} from '../types';
import {
  ETAPAS_OFICIALES,
  PUNTUACION_CONFIG,
  ETAPAS_INFO,
} from '../types';

// =============================================================================
// BASIC CALCULATIONS
// =============================================================================

/**
 * Calculate subtotal from an array of shots
 * @param disparos Array of 5 shot values (0-10 each)
 * @returns Sum of all shots (max 50)
 */
export function calcularSubtotal(disparos: Disparos | number[]): number {
  return disparos.reduce((sum, d) => sum + d, 0);
}

/**
 * Calculate total score from official stages only (1-4)
 * @param puntuaciones Array of all scores for a participant
 * @returns Total score from official stages (max 200)
 */
export function calcularPuntuacionTotal(puntuaciones: Puntuacion[]): number {
  return puntuaciones
    .filter((p) => esEtapaOficial(p.etapa))
    .reduce((sum, p) => sum + p.subtotal, 0);
}

/**
 * Calculate total X (center hits) from official stages only (1-4)
 * @param puntuaciones Array of all scores for a participant
 * @returns Total X count from official stages
 */
export function calcularTotalX(puntuaciones: Puntuacion[]): number {
  return puntuaciones
    .filter((p) => esEtapaOficial(p.etapa))
    .reduce((sum, p) => sum + p.cantidadX, 0);
}

/**
 * Count how many official stages a participant has completed
 * @param puntuaciones Array of scores for a participant
 * @returns Number of completed official stages (0-4)
 */
export function contarEtapasCompletadas(puntuaciones: Puntuacion[]): number {
  return puntuaciones.filter((p) => esEtapaOficial(p.etapa)).length;
}

/**
 * Get the maximum possible X count based on shots with value 10
 * @param disparos Array of 5 shot values
 * @returns Maximum possible X count (number of 10-point shots)
 */
export function getMaxX(disparos: Disparos | number[]): number {
  return disparos.filter((d) => d === PUNTUACION_CONFIG.PUNTOS_MAX).length;
}

// =============================================================================
// STAGE UTILITIES
// =============================================================================

/**
 * Check if a stage is an official scoring stage
 * @param etapa Stage to check
 * @returns true if stage counts for classification (1-4)
 */
export function esEtapaOficial(etapa: Etapa): etapa is EtapaOficial {
  return etapa !== 'prueba' && ETAPAS_OFICIALES.includes(etapa as EtapaOficial);
}

/**
 * Check if a stage is the practice stage
 * @param etapa Stage to check
 * @returns true if it's the practice stage
 */
export function esEtapaPrueba(etapa: Etapa): boolean {
  return etapa === 'prueba';
}

/**
 * Get stage information
 * @param etapa Stage identifier
 * @returns Stage metadata (distance, name, scoring status)
 */
export function getEtapaInfo(etapa: Etapa) {
  return ETAPAS_INFO[etapa];
}

/**
 * Get display name for a stage
 * @param etapa Stage identifier
 * @returns Human-readable stage name
 */
export function getNombreEtapa(etapa: Etapa): string {
  return ETAPAS_INFO[etapa].nombre;
}

/**
 * Get distance for a stage in meters
 * @param etapa Stage identifier
 * @returns Distance in meters
 */
export function getDistanciaEtapa(etapa: Etapa): number {
  return ETAPAS_INFO[etapa].distancia;
}

/**
 * Convert Etapa to a key for PuntuacionesPorEtapa
 */
export function etapaToKey(etapa: Etapa): keyof PuntuacionesPorEtapa {
  if (etapa === 'prueba') return 'prueba';
  return `etapa${etapa}` as keyof PuntuacionesPorEtapa;
}

/**
 * Get stages that a participant hasn't completed yet
 * @param puntuaciones Existing scores for the participant
 * @param includePrueba Whether to include practice stage
 * @returns Array of available stages
 */
export function getEtapasDisponibles(
  puntuaciones: Puntuacion[],
  includePrueba = true
): Etapa[] {
  const completadas = new Set(puntuaciones.map((p) => p.etapa));
  const todas: Etapa[] = includePrueba ? ['prueba', 1, 2, 3, 4] : [1, 2, 3, 4];
  return todas.filter((e) => !completadas.has(e));
}

// =============================================================================
// CLASSIFICATION
// =============================================================================

/**
 * Build score breakdown by stage for a participant
 */
function buildPuntuacionesPorEtapa(puntuaciones: Puntuacion[]): PuntuacionesPorEtapa {
  const result: PuntuacionesPorEtapa = {
    prueba: null,
    etapa1: null,
    etapa2: null,
    etapa3: null,
    etapa4: null,
  };

  puntuaciones.forEach((p) => {
    const key = etapaToKey(p.etapa);
    result[key] = p.subtotal;
  });

  return result;
}

/**
 * Build X breakdown by stage for a participant
 */
function buildXPorEtapa(puntuaciones: Puntuacion[]): XPorEtapa {
  const result: XPorEtapa = {
    prueba: null,
    etapa1: null,
    etapa2: null,
    etapa3: null,
    etapa4: null,
  };

  puntuaciones.forEach((p) => {
    const key = etapaToKey(p.etapa);
    result[key] = p.cantidadX;
  });

  return result;
}

/**
 * Generate classification entry for a single participant
 */
export function generarClasificacionParticipante(
  participante: Participante,
  puntuaciones: Puntuacion[]
): Omit<Clasificacion, 'posicion'> {
  const puntuacionesPorEtapa = buildPuntuacionesPorEtapa(puntuaciones);
  const xPorEtapa = buildXPorEtapa(puntuaciones);

  return {
    participanteId: participante.id,
    nombre: participante.nombre,
    categoria: participante.categoria,
    puntuacionTotal: calcularPuntuacionTotal(puntuaciones),
    puntuacionPrueba: puntuacionesPorEtapa.prueba,
    totalX: calcularTotalX(puntuaciones),
    xPrueba: xPorEtapa.prueba,
    etapasCompletadas: contarEtapasCompletadas(puntuaciones),
    puntuacionesPorEtapa,
    xPorEtapa,
  };
}

/**
 * Sort classification entries by score (desc) then by X count (desc)
 */
export function ordenarClasificacion(
  clasificaciones: Omit<Clasificacion, 'posicion'>[]
): Clasificacion[] {
  const sorted = [...clasificaciones].sort((a, b) => {
    // Primary: higher total score first
    if (b.puntuacionTotal !== a.puntuacionTotal) {
      return b.puntuacionTotal - a.puntuacionTotal;
    }
    // Tiebreaker: higher X count first
    return b.totalX - a.totalX;
  });

  // Assign positions (1-based)
  return sorted.map((entry, index) => ({
    ...entry,
    posicion: index + 1,
  }));
}

/**
 * Generate complete classification for a category
 * @param participantes All participants
 * @param puntuaciones All scores
 * @param categoria Category to generate classification for
 * @returns Sorted array of classification entries with positions
 */
export function generarClasificacion(
  participantes: Participante[],
  puntuaciones: Puntuacion[],
  categoria: Categoria
): Clasificacion[] {
  // Filter participants by category
  const participantesCategoria = participantes.filter(
    (p) => p.categoria === categoria
  );

  // Generate classification entries
  const entries = participantesCategoria.map((participante) => {
    const puntuacionesParticipante = puntuaciones.filter(
      (p) => p.participanteId === participante.id
    );
    return generarClasificacionParticipante(participante, puntuacionesParticipante);
  });

  // Sort and assign positions
  return ordenarClasificacion(entries);
}

/**
 * Generate classification for all categories
 */
export function generarClasificacionCompleta(
  participantes: Participante[],
  puntuaciones: Puntuacion[]
): Record<Categoria, Clasificacion[]> {
  return {
    light: generarClasificacion(participantes, puntuaciones, 'light'),
    heavy: generarClasificacion(participantes, puntuaciones, 'heavy'),
  };
}

// =============================================================================
// PODIUM
// =============================================================================

/**
 * Get medal type based on position
 */
function getMedalla(posicion: number): PodioEntry['medalla'] | null {
  switch (posicion) {
    case 1:
      return 'oro';
    case 2:
      return 'plata';
    case 3:
      return 'bronce';
    default:
      return null;
  }
}

/**
 * Generate podium (top 3) for a category
 * @param clasificacion Full classification for a category
 * @returns Array of top 3 entries with medal information
 */
export function generarPodio(clasificacion: Clasificacion[]): PodioEntry[] {
  return clasificacion.slice(0, 3).map((entry) => ({
    ...entry,
    medalla: getMedalla(entry.posicion)!,
  }));
}

/**
 * Generate podium for all categories
 */
export function generarPodioCompleto(
  participantes: Participante[],
  puntuaciones: Puntuacion[]
): Record<Categoria, PodioEntry[]> {
  const clasificacion = generarClasificacionCompleta(participantes, puntuaciones);
  return {
    light: generarPodio(clasificacion.light),
    heavy: generarPodio(clasificacion.heavy),
  };
}

// =============================================================================
// STATISTICS
// =============================================================================

/**
 * Calculate tournament statistics
 */
export function calcularEstadisticas(
  participantes: Participante[],
  puntuaciones: Puntuacion[]
): EstadisticasTorneo {
  const participantesLight = participantes.filter((p) => p.categoria === 'light');
  const participantesHeavy = participantes.filter((p) => p.categoria === 'heavy');

  // Count participants who completed all 4 official stages
  const participantesCompletos = participantes.filter((p) => {
    const puntuacionesParticipante = puntuaciones.filter(
      (punt) => punt.participanteId === p.id
    );
    return contarEtapasCompletadas(puntuacionesParticipante) === 4;
  }).length;

  // Calculate expected scores (5 stages per participant: prueba + 4 official)
  const puntuacionesEsperadas = participantes.length * 5;

  // Count participants with pending scores (less than 5 stages completed)
  const participantesConPendientes = participantes.filter((p) => {
    const puntuacionesParticipante = puntuaciones.filter(
      (punt) => punt.participanteId === p.id
    );
    return puntuacionesParticipante.length < 5;
  }).length;

  return {
    totalParticipantes: participantes.length,
    participantesLight: participantesLight.length,
    participantesHeavy: participantesHeavy.length,
    totalPuntuaciones: puntuaciones.length,
    participantesCompletos,
    puntuacionesEsperadas,
    participantesConPendientes,
  };
}

/**
 * Get the highest score in a category
 */
export function getMejorPuntuacion(clasificacion: Clasificacion[]): number {
  if (clasificacion.length === 0) return 0;
  return clasificacion[0].puntuacionTotal;
}

/**
 * Get average score for a category
 */
export function getPromedioPuntuacion(clasificacion: Clasificacion[]): number {
  if (clasificacion.length === 0) return 0;
  const total = clasificacion.reduce((sum, c) => sum + c.puntuacionTotal, 0);
  return Math.round(total / clasificacion.length);
}

/**
 * Check if there are ties in the top 3
 */
export function hayEmpatesEnPodio(clasificacion: Clasificacion[]): boolean {
  if (clasificacion.length < 2) return false;

  const top3 = clasificacion.slice(0, 3);
  for (let i = 0; i < top3.length - 1; i++) {
    if (top3[i].puntuacionTotal === top3[i + 1].puntuacionTotal) {
      return true;
    }
  }
  return false;
}

// =============================================================================
// FORMATTING
// =============================================================================

/**
 * Format score with X count for display
 * @example "185 (12X)"
 */
export function formatPuntuacionConX(puntuacion: number, x: number): string {
  return `${puntuacion} (${x}X)`;
}

/**
 * Format stage score for table display
 * Returns "-" if null, otherwise the score
 */
export function formatPuntuacionEtapa(puntuacion: number | null): string {
  return puntuacion === null ? '-' : String(puntuacion);
}

/**
 * Format practice score with parentheses (to indicate it doesn't count)
 * @example "(45)"
 */
export function formatPuntuacionPrueba(puntuacion: number | null): string {
  return puntuacion === null ? '-' : `(${puntuacion})`;
}

/**
 * Calculate completion percentage for a participant
 */
export function calcularPorcentajeCompletado(etapasCompletadas: number): number {
  return Math.round((etapasCompletadas / PUNTUACION_CONFIG.ETAPAS_OFICIALES_COUNT) * 100);
}
