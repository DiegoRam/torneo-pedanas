/**
 * useClasificacion Hook
 *
 * Custom hook for classification, ranking, and podium operations
 * with additional utility functions.
 */

import { useMemo, useCallback } from 'react';
import { useTorneo } from '../context/TorneoContext';
import type {
  Clasificacion,
  Categoria,
  PodioEntry,
  EstadisticasTorneo,
} from '../types';

/**
 * Extended statistics with additional computed values
 */
export interface ExtendedEstadisticas extends EstadisticasTorneo {
  /** Average score across all categories */
  promedioGeneral: number;
  /** Highest score achieved */
  mejorPuntuacion: number;
  /** Category with highest average score */
  categoriaLider: Categoria | null;
  /** Completion percentage (participants with all stages) */
  porcentajeCompletados: number;
}

/**
 * Category ranking summary
 */
export interface CategorySummary {
  categoria: Categoria;
  totalParticipantes: number;
  participantesConPuntos: number;
  mejorPuntuacion: number;
  promedioPuntuacion: number;
  lider: Clasificacion | null;
}

/**
 * Custom hook for classification and ranking operations
 *
 * @returns Object containing classification data and utility functions
 *
 * @example
 * ```tsx
 * const {
 *   loading,
 *   error,
 *   getClasificacion,
 *   getPodio,
 *   getEstadisticas
 * } = useClasificacion();
 *
 * // Get classification for light category
 * const lightRanking = getClasificacion('light');
 *
 * // Get podium for both categories
 * const podioCompleto = getPodioCompleto();
 * ```
 */
export function useClasificacion() {
  const {
    participantes,
    loading,
    error,
    getClasificacion: contextGetClasificacion,
    getClasificacionCompleta: contextGetClasificacionCompleta,
    getPodio: contextGetPodio,
    getPodioCompleto: contextGetPodioCompleto,
    getEstadisticas: contextGetEstadisticas,
  } = useTorneo();

  /**
   * Get classification/ranking for a specific category
   *
   * @param categoria - The category to get ranking for
   * @returns Sorted array of classification entries
   *
   * @example
   * ```tsx
   * const heavyRanking = getClasificacion('heavy');
   * heavyRanking.forEach(entry => {
   *   console.log(`${entry.posicion}. ${entry.nombre}: ${entry.puntuacionTotal}`);
   * });
   * ```
   */
  const getClasificacion = useCallback(
    (categoria: Categoria): Clasificacion[] => {
      return contextGetClasificacion(categoria);
    },
    [contextGetClasificacion]
  );

  /**
   * Get classification for all categories
   *
   * @returns Object with classification arrays for each category
   *
   * @example
   * ```tsx
   * const all = getClasificacionCompleta();
   * console.log('Light entries:', all.light.length);
   * console.log('Heavy entries:', all.heavy.length);
   * ```
   */
  const getClasificacionCompleta = useCallback((): Record<
    Categoria,
    Clasificacion[]
  > => {
    return contextGetClasificacionCompleta();
  }, [contextGetClasificacionCompleta]);

  /**
   * Get podium (top 3) for a specific category
   *
   * @param categoria - The category to get podium for
   * @returns Array of top 3 entries with medal information
   *
   * @example
   * ```tsx
   * const podio = getPodio('light');
   * podio.forEach(entry => {
   *   console.log(`${entry.medalla}: ${entry.nombre}`);
   * });
   * ```
   */
  const getPodio = useCallback(
    (categoria: Categoria): PodioEntry[] => {
      return contextGetPodio(categoria);
    },
    [contextGetPodio]
  );

  /**
   * Get podium for all categories
   *
   * @returns Object with podium arrays for each category
   *
   * @example
   * ```tsx
   * const podioCompleto = getPodioCompleto();
   * console.log('Light gold:', podioCompleto.light[0]?.nombre);
   * console.log('Heavy gold:', podioCompleto.heavy[0]?.nombre);
   * ```
   */
  const getPodioCompleto = useCallback((): Record<Categoria, PodioEntry[]> => {
    return contextGetPodioCompleto();
  }, [contextGetPodioCompleto]);

  /**
   * Get tournament statistics
   *
   * @returns Statistics object with participant and score counts
   *
   * @example
   * ```tsx
   * const stats = getEstadisticas();
   * console.log(`${stats.totalParticipantes} participants`);
   * console.log(`${stats.participantesCompletos} have finished all stages`);
   * ```
   */
  const getEstadisticas = useCallback((): EstadisticasTorneo => {
    return contextGetEstadisticas();
  }, [contextGetEstadisticas]);

  /**
   * Get extended statistics with additional computed values
   *
   * @returns Extended statistics object
   *
   * @example
   * ```tsx
   * const stats = getExtendedEstadisticas();
   * console.log(`Best score: ${stats.mejorPuntuacion}`);
   * console.log(`Completion rate: ${stats.porcentajeCompletados}%`);
   * ```
   */
  const getExtendedEstadisticas = useCallback((): ExtendedEstadisticas => {
    const baseStats = contextGetEstadisticas();
    const clasificacionCompleta = contextGetClasificacionCompleta();

    // Calculate averages and best scores
    let totalScore = 0;
    let scoreCount = 0;
    let mejorPuntuacion = 0;
    let lightAvg = 0;
    let heavyAvg = 0;

    // Light category stats
    if (clasificacionCompleta.light.length > 0) {
      const lightTotal = clasificacionCompleta.light.reduce(
        (sum, c) => sum + c.puntuacionTotal,
        0
      );
      lightAvg = lightTotal / clasificacionCompleta.light.length;
      totalScore += lightTotal;
      scoreCount += clasificacionCompleta.light.length;
      mejorPuntuacion = Math.max(
        mejorPuntuacion,
        clasificacionCompleta.light[0]?.puntuacionTotal ?? 0
      );
    }

    // Heavy category stats
    if (clasificacionCompleta.heavy.length > 0) {
      const heavyTotal = clasificacionCompleta.heavy.reduce(
        (sum, c) => sum + c.puntuacionTotal,
        0
      );
      heavyAvg = heavyTotal / clasificacionCompleta.heavy.length;
      totalScore += heavyTotal;
      scoreCount += clasificacionCompleta.heavy.length;
      mejorPuntuacion = Math.max(
        mejorPuntuacion,
        clasificacionCompleta.heavy[0]?.puntuacionTotal ?? 0
      );
    }

    // Determine leading category
    let categoriaLider: Categoria | null = null;
    if (lightAvg > 0 || heavyAvg > 0) {
      categoriaLider = lightAvg >= heavyAvg ? 'light' : 'heavy';
    }

    // Calculate completion percentage
    const porcentajeCompletados =
      baseStats.totalParticipantes > 0
        ? Math.round(
            (baseStats.participantesCompletos / baseStats.totalParticipantes) *
              100
          )
        : 0;

    return {
      ...baseStats,
      promedioGeneral: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0,
      mejorPuntuacion,
      categoriaLider,
      porcentajeCompletados,
    };
  }, [contextGetEstadisticas, contextGetClasificacionCompleta]);

  /**
   * Get summary for a specific category
   *
   * @param categoria - The category to summarize
   * @returns Category summary object
   *
   * @example
   * ```tsx
   * const summary = getCategorySummary('light');
   * console.log(`Leader: ${summary.lider?.nombre}`);
   * console.log(`Average score: ${summary.promedioPuntuacion}`);
   * ```
   */
  const getCategorySummary = useCallback(
    (categoria: Categoria): CategorySummary => {
      const clasificacion = contextGetClasificacion(categoria);
      const participantesConPuntos = clasificacion.filter(
        (c) => c.puntuacionTotal > 0
      ).length;

      let mejorPuntuacion = 0;
      let promedioPuntuacion = 0;

      if (clasificacion.length > 0) {
        mejorPuntuacion = clasificacion[0]?.puntuacionTotal ?? 0;
        const total = clasificacion.reduce(
          (sum, c) => sum + c.puntuacionTotal,
          0
        );
        promedioPuntuacion = Math.round(total / clasificacion.length);
      }

      return {
        categoria,
        totalParticipantes: clasificacion.length,
        participantesConPuntos,
        mejorPuntuacion,
        promedioPuntuacion,
        lider: clasificacion[0] ?? null,
      };
    },
    [contextGetClasificacion]
  );

  /**
   * Get summaries for all categories
   *
   * @returns Object with summaries for each category
   */
  const getAllCategorySummaries = useCallback((): Record<
    Categoria,
    CategorySummary
  > => {
    return {
      light: getCategorySummary('light'),
      heavy: getCategorySummary('heavy'),
    };
  }, [getCategorySummary]);

  /**
   * Get participant's ranking position in their category
   *
   * @param participanteId - The participant's unique ID
   * @returns Position (1-based) or null if not found
   *
   * @example
   * ```tsx
   * const position = getParticipantPosition('abc-123');
   * if (position) {
   *   console.log(`Currently ranked #${position}`);
   * }
   * ```
   */
  const getParticipantPosition = useCallback(
    (participanteId: string): number | null => {
      // Find participant to get their category
      const participante = participantes.find((p) => p.id === participanteId);
      if (!participante) return null;

      const clasificacion = contextGetClasificacion(participante.categoria);
      const entry = clasificacion.find(
        (c) => c.participanteId === participanteId
      );

      return entry?.posicion ?? null;
    },
    [participantes, contextGetClasificacion]
  );

  /**
   * Get participant's classification entry
   *
   * @param participanteId - The participant's unique ID
   * @returns Classification entry or null if not found
   */
  const getParticipantClasificacion = useCallback(
    (participanteId: string): Clasificacion | null => {
      const participante = participantes.find((p) => p.id === participanteId);
      if (!participante) return null;

      const clasificacion = contextGetClasificacion(participante.categoria);
      return clasificacion.find((c) => c.participanteId === participanteId) ?? null;
    },
    [participantes, contextGetClasificacion]
  );

  /**
   * Check if a participant is on the podium (top 3)
   *
   * @param participanteId - The participant's unique ID
   * @returns true if participant is in top 3 of their category
   */
  const isOnPodium = useCallback(
    (participanteId: string): boolean => {
      const position = getParticipantPosition(participanteId);
      return position !== null && position <= 3;
    },
    [getParticipantPosition]
  );

  /**
   * Check if there are any ties in the podium for a category
   *
   * @param categoria - The category to check
   * @returns true if there are ties in top 3
   */
  const hasPodiumTies = useCallback(
    (categoria: Categoria): boolean => {
      const clasificacion = contextGetClasificacion(categoria);
      if (clasificacion.length < 2) return false;

      const top3 = clasificacion.slice(0, 3);
      for (let i = 0; i < top3.length - 1; i++) {
        if (top3[i].puntuacionTotal === top3[i + 1].puntuacionTotal) {
          return true;
        }
      }
      return false;
    },
    [contextGetClasificacion]
  );

  /**
   * Memoized classification for both categories
   * Useful when you need to display both at once
   */
  const clasificacionCompleta = useMemo(() => {
    return contextGetClasificacionCompleta();
  }, [contextGetClasificacionCompleta]);

  /**
   * Memoized podium for both categories
   */
  const podioCompleto = useMemo(() => {
    return contextGetPodioCompleto();
  }, [contextGetPodioCompleto]);

  return {
    // State
    loading,
    error,

    // Classification functions
    getClasificacion,
    getClasificacionCompleta,

    // Podium functions
    getPodio,
    getPodioCompleto,

    // Statistics
    getEstadisticas,
    getExtendedEstadisticas,
    getCategorySummary,
    getAllCategorySummaries,

    // Participant-specific
    getParticipantPosition,
    getParticipantClasificacion,
    isOnPodium,

    // Utility
    hasPodiumTies,

    // Memoized data
    clasificacionCompleta,
    podioCompleto,
  };
}

export default useClasificacion;
