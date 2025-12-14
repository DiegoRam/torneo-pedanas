/**
 * useParticipantes Hook
 *
 * Custom hook for participant management with additional utility functions
 * beyond what the context provides.
 */

import { useMemo, useCallback } from 'react';
import { useTorneo } from '../context/TorneoContext';
import type { Participante, Categoria } from '../types';

/**
 * Filter type for participant category filtering
 */
export type CategoriaFilter = Categoria | 'todos';

/**
 * Custom hook for participant operations
 *
 * @returns Object containing participant data, actions, and utility functions
 *
 * @example
 * ```tsx
 * const {
 *   participantes,
 *   loading,
 *   error,
 *   addParticipante,
 *   getParticipanteById,
 *   filterByCategoria,
 *   searchParticipantes
 * } = useParticipantes();
 *
 * // Search participants
 * const results = searchParticipantes('juan');
 *
 * // Filter by category
 * const lightParticipants = filterByCategoria('light');
 * ```
 */
export function useParticipantes() {
  const {
    participantes,
    loading,
    error,
    addParticipante,
    updateParticipante,
    deleteParticipante,
    getParticipante,
    getParticipanteByDni,
  } = useTorneo();

  /**
   * Get a participant by their unique ID
   *
   * @param id - The unique identifier of the participant
   * @returns The participant if found, undefined otherwise
   *
   * @example
   * ```tsx
   * const participant = getParticipanteById('abc-123');
   * if (participant) {
   *   console.log(participant.nombre);
   * }
   * ```
   */
  const getParticipanteById = useCallback(
    (id: string): Participante | undefined => {
      return getParticipante(id);
    },
    [getParticipante]
  );

  /**
   * Filter participants by category
   *
   * @param categoria - Category to filter by ('light', 'heavy', or 'todos' for all)
   * @returns Array of participants matching the category filter
   *
   * @example
   * ```tsx
   * // Get only light category participants
   * const lightParticipants = filterByCategoria('light');
   *
   * // Get all participants
   * const allParticipants = filterByCategoria('todos');
   * ```
   */
  const filterByCategoria = useCallback(
    (categoria: CategoriaFilter): Participante[] => {
      if (categoria === 'todos') {
        return participantes;
      }
      return participantes.filter((p) => p.categoria === categoria);
    },
    [participantes]
  );

  /**
   * Search participants by name or DNI
   *
   * Performs a case-insensitive search on both nombre and dni fields.
   * Returns all matching participants.
   *
   * @param query - Search query string
   * @returns Array of participants matching the search query
   *
   * @example
   * ```tsx
   * // Search by name
   * const results = searchParticipantes('garcía');
   *
   * // Search by DNI
   * const byDni = searchParticipantes('12345');
   *
   * // Empty query returns all
   * const all = searchParticipantes('');
   * ```
   */
  const searchParticipantes = useCallback(
    (query: string): Participante[] => {
      const trimmedQuery = query.trim().toLowerCase();

      if (!trimmedQuery) {
        return participantes;
      }

      return participantes.filter((p) => {
        const nombreMatch = p.nombre.toLowerCase().includes(trimmedQuery);
        const dniMatch = p.dni.toLowerCase().includes(trimmedQuery);
        return nombreMatch || dniMatch;
      });
    },
    [participantes]
  );

  /**
   * Combined search and filter function
   *
   * Applies both category filter and search query simultaneously.
   *
   * @param categoria - Category to filter by
   * @param query - Search query string
   * @returns Array of participants matching both filters
   *
   * @example
   * ```tsx
   * // Search for "juan" in light category only
   * const results = searchAndFilter('light', 'juan');
   * ```
   */
  const searchAndFilter = useCallback(
    (categoria: CategoriaFilter, query: string): Participante[] => {
      let filtered = filterByCategoria(categoria);
      const trimmedQuery = query.trim().toLowerCase();

      if (trimmedQuery) {
        filtered = filtered.filter((p) => {
          const nombreMatch = p.nombre.toLowerCase().includes(trimmedQuery);
          const dniMatch = p.dni.toLowerCase().includes(trimmedQuery);
          return nombreMatch || dniMatch;
        });
      }

      return filtered;
    },
    [filterByCategoria]
  );

  /**
   * Get count of participants by category
   *
   * Returns a memoized object with counts for each category.
   */
  const countByCategoria = useMemo(() => {
    return {
      light: participantes.filter((p) => p.categoria === 'light').length,
      heavy: participantes.filter((p) => p.categoria === 'heavy').length,
      total: participantes.length,
    };
  }, [participantes]);

  /**
   * Check if a DNI already exists (useful for form validation)
   *
   * @param dni - DNI to check
   * @param excludeId - Optional participant ID to exclude (for updates)
   * @returns true if DNI exists, false otherwise
   *
   * @example
   * ```tsx
   * // Check if DNI is taken
   * if (isDniTaken('12345678')) {
   *   setError('DNI ya registrado');
   * }
   *
   * // Exclude current participant when editing
   * if (isDniTaken('12345678', currentParticipantId)) {
   *   setError('DNI ya registrado por otro participante');
   * }
   * ```
   */
  const isDniTaken = useCallback(
    (dni: string, excludeId?: string): boolean => {
      const existing = getParticipanteByDni(dni);
      if (!existing) return false;
      if (excludeId && existing.id === excludeId) return false;
      return true;
    },
    [getParticipanteByDni]
  );

  return {
    // State
    participantes,
    loading,
    error,

    // CRUD operations from context
    addParticipante,
    updateParticipante,
    deleteParticipante,

    // Lookup functions
    getParticipanteById,
    getParticipanteByDni,

    // Filter and search
    filterByCategoria,
    searchParticipantes,
    searchAndFilter,

    // Utility
    countByCategoria,
    isDniTaken,
  };
}

export default useParticipantes;
