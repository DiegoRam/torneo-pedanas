/**
 * usePuntuaciones Hook
 *
 * Custom hook for score management with additional utility functions
 * beyond what the context provides.
 */

import { useMemo, useCallback } from 'react';
import { useTorneo } from '../context/TorneoContext';
import { getEtapasDisponibles as calcGetEtapasDisponibles, esEtapaOficial } from '../utils/calculations';
import type { Puntuacion, Etapa } from '../types';
import { ETAPAS_ORDEN } from '../types';

/**
 * Summary of scores for a participant
 */
export interface ScoreSummary {
  /** Total score from official stages */
  totalScore: number;
  /** Total X (center hits) from official stages */
  totalX: number;
  /** Number of official stages completed */
  etapasCompletadas: number;
  /** Whether practice stage is completed */
  pruebaCompletada: boolean;
  /** Practice stage score (null if not completed) */
  puntuacionPrueba: number | null;
}

/**
 * Custom hook for score operations
 *
 * @returns Object containing score data, actions, and utility functions
 *
 * @example
 * ```tsx
 * const {
 *   puntuaciones,
 *   loading,
 *   error,
 *   addPuntuacion,
 *   getPuntuacionesByParticipante,
 *   getEtapasDisponibles
 * } = usePuntuaciones();
 *
 * // Get available stages for a participant
 * const available = getEtapasDisponibles('participant-id');
 * ```
 */
export function usePuntuaciones() {
  const {
    puntuaciones,
    loading,
    error,
    addPuntuacion,
    updatePuntuacion,
    deletePuntuacion,
    getPuntuacionesByParticipante: contextGetByParticipante,
    getPuntuacionesByEtapa: contextGetByEtapa,
    getPuntuacion,
  } = useTorneo();

  /**
   * Get all scores for a specific participant
   *
   * @param participanteId - The participant's unique ID
   * @returns Array of scores for the participant
   *
   * @example
   * ```tsx
   * const scores = getPuntuacionesByParticipante('abc-123');
   * console.log(`${scores.length} stages completed`);
   * ```
   */
  const getPuntuacionesByParticipante = useCallback(
    (participanteId: string): Puntuacion[] => {
      return contextGetByParticipante(participanteId);
    },
    [contextGetByParticipante]
  );

  /**
   * Get all scores for a specific stage
   *
   * @param etapa - The stage identifier
   * @returns Array of all scores for that stage across all participants
   *
   * @example
   * ```tsx
   * const stage1Scores = getPuntuacionesByEtapa(1);
   * console.log(`${stage1Scores.length} participants completed stage 1`);
   * ```
   */
  const getPuntuacionesByEtapa = useCallback(
    (etapa: Etapa): Puntuacion[] => {
      return contextGetByEtapa(etapa);
    },
    [contextGetByEtapa]
  );

  /**
   * Get stages that a participant has NOT completed yet
   *
   * @param participanteId - The participant's unique ID
   * @param includePrueba - Whether to include practice stage (default: true)
   * @returns Array of available (uncompleted) stages
   *
   * @example
   * ```tsx
   * // Get all available stages including practice
   * const available = getEtapasDisponibles('abc-123');
   *
   * // Get only official stages available
   * const officialAvailable = getEtapasDisponibles('abc-123', false);
   * ```
   */
  const getEtapasDisponibles = useCallback(
    (participanteId: string, includePrueba = true): Etapa[] => {
      const participantScores = contextGetByParticipante(participanteId);
      return calcGetEtapasDisponibles(participantScores, includePrueba);
    },
    [contextGetByParticipante]
  );

  /**
   * Get stages that a participant has completed
   *
   * @param participanteId - The participant's unique ID
   * @returns Array of completed stages in order
   *
   * @example
   * ```tsx
   * const completed = getEtapasCompletadas('abc-123');
   * // Returns: ['prueba', 1, 2] if those are completed
   * ```
   */
  const getEtapasCompletadas = useCallback(
    (participanteId: string): Etapa[] => {
      const participantScores = contextGetByParticipante(participanteId);
      const completedSet = new Set(participantScores.map((p) => p.etapa));
      return ETAPAS_ORDEN.filter((etapa) => completedSet.has(etapa));
    },
    [contextGetByParticipante]
  );

  /**
   * Check if a participant has completed a specific stage
   *
   * @param participanteId - The participant's unique ID
   * @param etapa - The stage to check
   * @returns true if the stage is completed
   *
   * @example
   * ```tsx
   * if (hasCompletedEtapa('abc-123', 'prueba')) {
   *   console.log('Practice stage completed');
   * }
   * ```
   */
  const hasCompletedEtapa = useCallback(
    (participanteId: string, etapa: Etapa): boolean => {
      return getPuntuacion(participanteId, etapa) !== undefined;
    },
    [getPuntuacion]
  );

  /**
   * Get a summary of scores for a participant
   *
   * @param participanteId - The participant's unique ID
   * @returns Score summary object
   *
   * @example
   * ```tsx
   * const summary = getScoreSummary('abc-123');
   * console.log(`Total: ${summary.totalScore} points, ${summary.totalX} X's`);
   * ```
   */
  const getScoreSummary = useCallback(
    (participanteId: string): ScoreSummary => {
      const scores = contextGetByParticipante(participanteId);

      let totalScore = 0;
      let totalX = 0;
      let etapasCompletadas = 0;
      let pruebaCompletada = false;
      let puntuacionPrueba: number | null = null;

      scores.forEach((score) => {
        if (esEtapaOficial(score.etapa)) {
          totalScore += score.subtotal;
          totalX += score.cantidadX;
          etapasCompletadas++;
        } else if (score.etapa === 'prueba') {
          pruebaCompletada = true;
          puntuacionPrueba = score.subtotal;
        }
      });

      return {
        totalScore,
        totalX,
        etapasCompletadas,
        pruebaCompletada,
        puntuacionPrueba,
      };
    },
    [contextGetByParticipante]
  );

  /**
   * Get the next stage a participant should complete
   *
   * Returns stages in order: prueba, 1, 2, 3, 4
   *
   * @param participanteId - The participant's unique ID
   * @param skipPrueba - Skip practice stage (default: false)
   * @returns The next stage to complete, or null if all completed
   *
   * @example
   * ```tsx
   * const next = getNextEtapa('abc-123');
   * if (next) {
   *   console.log(`Next stage: ${next}`);
   * } else {
   *   console.log('All stages completed');
   * }
   * ```
   */
  const getNextEtapa = useCallback(
    (participanteId: string, skipPrueba = false): Etapa | null => {
      const available = getEtapasDisponibles(participanteId, !skipPrueba);
      return available.length > 0 ? available[0] : null;
    },
    [getEtapasDisponibles]
  );

  /**
   * Get statistics about stage completion across all participants
   */
  const stageCompletionStats = useMemo(() => {
    const stats: Record<Etapa, number> = {
      prueba: 0,
      1: 0,
      2: 0,
      3: 0,
      4: 0,
    };

    puntuaciones.forEach((p) => {
      stats[p.etapa]++;
    });

    return stats;
  }, [puntuaciones]);

  /**
   * Get the count of official stages completed for a participant
   *
   * @param participanteId - The participant's unique ID
   * @returns Number of official stages completed (0-4)
   */
  const getOfficialStagesCompleted = useCallback(
    (participanteId: string): number => {
      const scores = contextGetByParticipante(participanteId);
      return scores.filter((s) => esEtapaOficial(s.etapa)).length;
    },
    [contextGetByParticipante]
  );

  /**
   * Check if a participant has completed all official stages
   *
   * @param participanteId - The participant's unique ID
   * @returns true if all 4 official stages are completed
   */
  const hasCompletedAllOfficial = useCallback(
    (participanteId: string): boolean => {
      return getOfficialStagesCompleted(participanteId) === 4;
    },
    [getOfficialStagesCompleted]
  );

  /**
   * Get scores sorted by stage order for a participant
   *
   * @param participanteId - The participant's unique ID
   * @returns Scores sorted in stage order (prueba, 1, 2, 3, 4)
   */
  const getSortedScores = useCallback(
    (participanteId: string): Puntuacion[] => {
      const scores = contextGetByParticipante(participanteId);
      const stageOrder = new Map<Etapa, number>(
        ETAPAS_ORDEN.map((etapa, index) => [etapa, index])
      );

      return [...scores].sort((a, b) => {
        const orderA = stageOrder.get(a.etapa) ?? 999;
        const orderB = stageOrder.get(b.etapa) ?? 999;
        return orderA - orderB;
      });
    },
    [contextGetByParticipante]
  );

  return {
    // State
    puntuaciones,
    loading,
    error,

    // CRUD operations from context
    addPuntuacion,
    updatePuntuacion,
    deletePuntuacion,

    // Lookup functions
    getPuntuacionesByParticipante,
    getPuntuacionesByEtapa,
    getPuntuacion,

    // Stage availability
    getEtapasDisponibles,
    getEtapasCompletadas,
    hasCompletedEtapa,
    getNextEtapa,

    // Summary and stats
    getScoreSummary,
    stageCompletionStats,
    getOfficialStagesCompleted,
    hasCompletedAllOfficial,

    // Utility
    getSortedScores,
  };
}

export default usePuntuaciones;
