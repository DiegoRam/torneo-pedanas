/**
 * TorneoContext - Global State Management
 *
 * Provides centralized state management for the tournament application.
 * Handles participants, scores, classification, and Excel operations.
 */

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';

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
  PodioEntry,
  EstadisticasTorneo,
} from '../types';

import * as excelService from '../services/excelService';
import {
  generarClasificacion,
  generarClasificacionCompleta,
  generarPodio,
  calcularEstadisticas,
} from '../utils/calculations';
import {
  validarParticipante,
  validarActualizacionParticipante,
  validarPuntuacion,
  validarActualizacionPuntuacion,
  puedeEliminarParticipante,
} from '../utils/validations';

// =============================================================================
// TYPES
// =============================================================================

interface TorneoState {
  participantes: Participante[];
  puntuaciones: Puntuacion[];
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

type TorneoAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'INITIALIZE'; payload: { participantes: Participante[]; puntuaciones: Puntuacion[] } }
  | { type: 'ADD_PARTICIPANTE'; payload: Participante }
  | { type: 'UPDATE_PARTICIPANTE'; payload: Participante }
  | { type: 'DELETE_PARTICIPANTE'; payload: string }
  | { type: 'ADD_PUNTUACION'; payload: Puntuacion }
  | { type: 'UPDATE_PUNTUACION'; payload: Puntuacion }
  | { type: 'DELETE_PUNTUACION'; payload: string }
  | { type: 'DELETE_PUNTUACIONES_PARTICIPANTE'; payload: string }
  | { type: 'IMPORT_DATA'; payload: { participantes: Participante[]; puntuaciones: Puntuacion[] } }
  | { type: 'CLEAR_ALL' };

interface TorneoContextValue extends TorneoState {
  // Participantes
  addParticipante: (data: NuevoParticipante) => Promise<Participante>;
  updateParticipante: (data: ActualizarParticipante) => Promise<Participante>;
  deleteParticipante: (id: string, deletePuntuaciones?: boolean) => Promise<void>;
  getParticipante: (id: string) => Participante | undefined;
  getParticipanteByDni: (dni: string) => Participante | undefined;

  // Puntuaciones
  addPuntuacion: (data: NuevaPuntuacion) => Promise<Puntuacion>;
  updatePuntuacion: (data: ActualizarPuntuacion) => Promise<Puntuacion>;
  deletePuntuacion: (id: string) => Promise<void>;
  getPuntuacionesByParticipante: (participanteId: string) => Puntuacion[];
  getPuntuacionesByEtapa: (etapa: Etapa) => Puntuacion[];
  getPuntuacion: (participanteId: string, etapa: Etapa) => Puntuacion | undefined;

  // Clasificacion
  getClasificacion: (categoria: Categoria) => Clasificacion[];
  getClasificacionCompleta: () => Record<Categoria, Clasificacion[]>;
  getPodio: (categoria: Categoria) => PodioEntry[];
  getPodioCompleto: () => Record<Categoria, PodioEntry[]>;

  // Statistics
  getEstadisticas: () => EstadisticasTorneo;

  // Excel operations
  exportToExcel: (filename?: string) => void;
  createBackup: () => void;
  importFromExcel: (file: File, overwrite?: boolean) => Promise<{ participantesImportados: number; puntuacionesImportadas: number }>;

  // Utility
  clearError: () => void;
  clearAllData: () => void;
  reload: () => void;
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: TorneoState = {
  participantes: [],
  puntuaciones: [],
  loading: true,
  error: null,
  initialized: false,
};

// =============================================================================
// REDUCER
// =============================================================================

function torneoReducer(state: TorneoState, action: TorneoAction): TorneoState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };

    case 'INITIALIZE':
      return {
        ...state,
        participantes: action.payload.participantes,
        puntuaciones: action.payload.puntuaciones,
        loading: false,
        initialized: true,
      };

    case 'ADD_PARTICIPANTE':
      return {
        ...state,
        participantes: [...state.participantes, action.payload],
      };

    case 'UPDATE_PARTICIPANTE':
      return {
        ...state,
        participantes: state.participantes.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };

    case 'DELETE_PARTICIPANTE':
      return {
        ...state,
        participantes: state.participantes.filter((p) => p.id !== action.payload),
      };

    case 'ADD_PUNTUACION':
      return {
        ...state,
        puntuaciones: [...state.puntuaciones, action.payload],
      };

    case 'UPDATE_PUNTUACION':
      return {
        ...state,
        puntuaciones: state.puntuaciones.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };

    case 'DELETE_PUNTUACION':
      return {
        ...state,
        puntuaciones: state.puntuaciones.filter((p) => p.id !== action.payload),
      };

    case 'DELETE_PUNTUACIONES_PARTICIPANTE':
      return {
        ...state,
        puntuaciones: state.puntuaciones.filter(
          (p) => p.participanteId !== action.payload
        ),
      };

    case 'IMPORT_DATA':
      return {
        ...state,
        participantes: action.payload.participantes,
        puntuaciones: action.payload.puntuaciones,
      };

    case 'CLEAR_ALL':
      return {
        ...state,
        participantes: [],
        puntuaciones: [],
      };

    default:
      return state;
  }
}

// =============================================================================
// CONTEXT
// =============================================================================

const TorneoContext = createContext<TorneoContextValue | null>(null);

// =============================================================================
// PROVIDER
// =============================================================================

interface TorneoProviderProps {
  children: ReactNode;
}

export function TorneoProvider({ children }: TorneoProviderProps) {
  const [state, dispatch] = useReducer(torneoReducer, initialState);

  // ---------------------------------------------------------------------------
  // INITIALIZATION
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const initialize = () => {
      try {
        excelService.initializeExcel();
        const participantes = excelService.loadParticipantes();
        const puntuaciones = excelService.loadPuntuaciones();
        dispatch({ type: 'INITIALIZE', payload: { participantes, puntuaciones } });
      } catch (error) {
        dispatch({
          type: 'SET_ERROR',
          payload: error instanceof Error ? error.message : 'Error al inicializar',
        });
      }
    };

    initialize();
  }, []);

  // ---------------------------------------------------------------------------
  // PARTICIPANTES
  // ---------------------------------------------------------------------------

  const addParticipante = useCallback(
    async (data: NuevoParticipante): Promise<Participante> => {
      // Validate
      const validation = validarParticipante(data, state.participantes);
      if (!validation.valid) {
        throw new Error(validation.errors[0]);
      }

      // Save to storage
      const newParticipante = excelService.saveParticipante(data);

      // Update state
      dispatch({ type: 'ADD_PARTICIPANTE', payload: newParticipante });

      return newParticipante;
    },
    [state.participantes]
  );

  const updateParticipante = useCallback(
    async (data: ActualizarParticipante): Promise<Participante> => {
      // Validate
      const validation = validarActualizacionParticipante(
        data.id,
        data,
        state.participantes,
        state.puntuaciones
      );
      if (!validation.valid) {
        throw new Error(validation.errors[0]);
      }

      // Save to storage
      const updated = excelService.updateParticipante(data);

      // Update state
      dispatch({ type: 'UPDATE_PARTICIPANTE', payload: updated });

      return updated;
    },
    [state.participantes, state.puntuaciones]
  );

  const deleteParticipante = useCallback(
    async (id: string, deletePuntuaciones = false): Promise<void> => {
      // Check if can delete
      if (!deletePuntuaciones) {
        const validation = puedeEliminarParticipante(id, state.puntuaciones);
        if (!validation.valid) {
          throw new Error(validation.errors[0]);
        }
      }

      // Delete from storage
      excelService.deleteParticipante(id, deletePuntuaciones);

      // Update state
      if (deletePuntuaciones) {
        dispatch({ type: 'DELETE_PUNTUACIONES_PARTICIPANTE', payload: id });
      }
      dispatch({ type: 'DELETE_PARTICIPANTE', payload: id });
    },
    [state.puntuaciones]
  );

  const getParticipante = useCallback(
    (id: string): Participante | undefined => {
      return state.participantes.find((p) => p.id === id);
    },
    [state.participantes]
  );

  const getParticipanteByDni = useCallback(
    (dni: string): Participante | undefined => {
      return state.participantes.find((p) => p.dni === dni);
    },
    [state.participantes]
  );

  // ---------------------------------------------------------------------------
  // PUNTUACIONES
  // ---------------------------------------------------------------------------

  const addPuntuacion = useCallback(
    async (data: NuevaPuntuacion): Promise<Puntuacion> => {
      // Validate
      const validation = validarPuntuacion(data, state.participantes, state.puntuaciones);
      if (!validation.valid) {
        throw new Error(validation.errors[0]);
      }

      // Save to storage
      const newPuntuacion = excelService.savePuntuacion(data);

      // Update state
      dispatch({ type: 'ADD_PUNTUACION', payload: newPuntuacion });

      return newPuntuacion;
    },
    [state.participantes, state.puntuaciones]
  );

  const updatePuntuacion = useCallback(
    async (data: ActualizarPuntuacion): Promise<Puntuacion> => {
      // Find current puntuacion
      const current = state.puntuaciones.find((p) => p.id === data.id);
      if (!current) {
        throw new Error('Puntuacion no encontrada');
      }

      // Validate
      const validation = validarActualizacionPuntuacion(
        data.id,
        data,
        current,
        state.participantes,
        state.puntuaciones
      );
      if (!validation.valid) {
        throw new Error(validation.errors[0]);
      }

      // Save to storage
      const updated = excelService.updatePuntuacion(data);

      // Update state
      dispatch({ type: 'UPDATE_PUNTUACION', payload: updated });

      return updated;
    },
    [state.participantes, state.puntuaciones]
  );

  const deletePuntuacion = useCallback(async (id: string): Promise<void> => {
    // Delete from storage
    excelService.deletePuntuacion(id);

    // Update state
    dispatch({ type: 'DELETE_PUNTUACION', payload: id });
  }, []);

  const getPuntuacionesByParticipante = useCallback(
    (participanteId: string): Puntuacion[] => {
      return state.puntuaciones.filter((p) => p.participanteId === participanteId);
    },
    [state.puntuaciones]
  );

  const getPuntuacionesByEtapa = useCallback(
    (etapa: Etapa): Puntuacion[] => {
      return state.puntuaciones.filter((p) => p.etapa === etapa);
    },
    [state.puntuaciones]
  );

  const getPuntuacion = useCallback(
    (participanteId: string, etapa: Etapa): Puntuacion | undefined => {
      return state.puntuaciones.find(
        (p) => p.participanteId === participanteId && p.etapa === etapa
      );
    },
    [state.puntuaciones]
  );

  // ---------------------------------------------------------------------------
  // CLASIFICACION
  // ---------------------------------------------------------------------------

  const getClasificacion = useCallback(
    (categoria: Categoria): Clasificacion[] => {
      return generarClasificacion(state.participantes, state.puntuaciones, categoria);
    },
    [state.participantes, state.puntuaciones]
  );

  const getClasificacionCompletaFn = useCallback((): Record<Categoria, Clasificacion[]> => {
    return generarClasificacionCompleta(state.participantes, state.puntuaciones);
  }, [state.participantes, state.puntuaciones]);

  const getPodioFn = useCallback(
    (categoria: Categoria): PodioEntry[] => {
      const clasificacion = generarClasificacion(
        state.participantes,
        state.puntuaciones,
        categoria
      );
      return generarPodio(clasificacion);
    },
    [state.participantes, state.puntuaciones]
  );

  const getPodioCompleto = useCallback((): Record<Categoria, PodioEntry[]> => {
    const clasificacionCompleta = generarClasificacionCompleta(
      state.participantes,
      state.puntuaciones
    );
    return {
      light: generarPodio(clasificacionCompleta.light),
      heavy: generarPodio(clasificacionCompleta.heavy),
    };
  }, [state.participantes, state.puntuaciones]);

  // ---------------------------------------------------------------------------
  // STATISTICS
  // ---------------------------------------------------------------------------

  const getEstadisticas = useCallback((): EstadisticasTorneo => {
    return calcularEstadisticas(state.participantes, state.puntuaciones);
  }, [state.participantes, state.puntuaciones]);

  // ---------------------------------------------------------------------------
  // EXCEL OPERATIONS
  // ---------------------------------------------------------------------------

  const exportToExcel = useCallback((filename?: string): void => {
    excelService.exportToExcel(filename);
  }, []);

  const createBackup = useCallback((): void => {
    excelService.createBackup();
  }, []);

  const importFromExcel = useCallback(
    async (
      file: File,
      overwrite = false
    ): Promise<{ participantesImportados: number; puntuacionesImportadas: number }> => {
      dispatch({ type: 'SET_LOADING', payload: true });

      try {
        const result = await excelService.importFromExcel(file, overwrite);

        // Reload data from storage
        const participantes = excelService.loadParticipantes();
        const puntuaciones = excelService.loadPuntuaciones();

        dispatch({ type: 'IMPORT_DATA', payload: { participantes, puntuaciones } });
        dispatch({ type: 'SET_LOADING', payload: false });

        return result;
      } catch (error) {
        dispatch({
          type: 'SET_ERROR',
          payload: error instanceof Error ? error.message : 'Error al importar',
        });
        throw error;
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // UTILITY
  // ---------------------------------------------------------------------------

  const clearError = useCallback((): void => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const clearAllData = useCallback((): void => {
    excelService.clearAllData();
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const reload = useCallback((): void => {
    const participantes = excelService.loadParticipantes();
    const puntuaciones = excelService.loadPuntuaciones();
    dispatch({ type: 'IMPORT_DATA', payload: { participantes, puntuaciones } });
  }, []);

  // ---------------------------------------------------------------------------
  // CONTEXT VALUE
  // ---------------------------------------------------------------------------

  const value = useMemo<TorneoContextValue>(
    () => ({
      // State
      ...state,

      // Participantes
      addParticipante,
      updateParticipante,
      deleteParticipante,
      getParticipante,
      getParticipanteByDni,

      // Puntuaciones
      addPuntuacion,
      updatePuntuacion,
      deletePuntuacion,
      getPuntuacionesByParticipante,
      getPuntuacionesByEtapa,
      getPuntuacion,

      // Clasificacion
      getClasificacion,
      getClasificacionCompleta: getClasificacionCompletaFn,
      getPodio: getPodioFn,
      getPodioCompleto,

      // Statistics
      getEstadisticas,

      // Excel
      exportToExcel,
      createBackup,
      importFromExcel,

      // Utility
      clearError,
      clearAllData,
      reload,
    }),
    [
      state,
      addParticipante,
      updateParticipante,
      deleteParticipante,
      getParticipante,
      getParticipanteByDni,
      addPuntuacion,
      updatePuntuacion,
      deletePuntuacion,
      getPuntuacionesByParticipante,
      getPuntuacionesByEtapa,
      getPuntuacion,
      getClasificacion,
      getClasificacionCompletaFn,
      getPodioFn,
      getPodioCompleto,
      getEstadisticas,
      exportToExcel,
      createBackup,
      importFromExcel,
      clearError,
      clearAllData,
      reload,
    ]
  );

  return (
    <TorneoContext.Provider value={value}>{children}</TorneoContext.Provider>
  );
}

// =============================================================================
// HOOK
// =============================================================================

/**
 * Hook to access the Torneo context
 * @throws Error if used outside TorneoProvider
 *
 * NOTE: For selective access to specific features, use the enhanced hooks
 * from src/hooks/ instead:
 * - useParticipantes() - Participant management with search/filter
 * - usePuntuaciones() - Score management with stage availability
 * - useClasificacion() - Rankings with extended statistics
 * - useExcel() - Excel operations with validation
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useTorneo(): TorneoContextValue {
  const context = useContext(TorneoContext);

  if (!context) {
    throw new Error('useTorneo must be used within a TorneoProvider');
  }

  return context;
}

export default TorneoContext;
