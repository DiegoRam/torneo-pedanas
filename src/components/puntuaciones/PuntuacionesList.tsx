import React, { useState, useMemo, useCallback } from 'react';
import { useParticipantes, usePuntuaciones } from '../../hooks';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Alert } from '../ui/Alert';
import { Table, TableRow, TableCell } from '../ui/Table';
import { PuntuacionDetalle } from './PuntuacionDetalle';
import type { Puntuacion, Etapa } from '../../types';
import { ETAPAS_INFO, CATEGORIAS_INFO } from '../../types';

/**
 * Props interface for PuntuacionesList component
 */
export interface PuntuacionesListProps {
  /** Callback when user wants to add a new score */
  onAdd?: () => void;
  /** Callback when user wants to edit a score */
  onEdit?: (puntuacion: Puntuacion) => void;
}

/**
 * Filter type for stage selection including 'todas'
 */
type FiltroEtapa = 'todas' | Etapa;

/**
 * Tab button configuration
 */
interface TabConfig {
  id: FiltroEtapa;
  label: string;
}

/**
 * Tab configurations for filtering by stage
 */
const TABS: TabConfig[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'prueba', label: 'Prueba' },
  { id: 1, label: 'Etapa 1' },
  { id: 2, label: 'Etapa 2' },
  { id: 3, label: 'Etapa 3' },
  { id: 4, label: 'Etapa 4' },
];

/**
 * Table headers configuration
 */
const TABLE_HEADERS = [
  'Participante',
  'Categoria',
  'Etapa',
  'Disparos',
  'X',
  'Subtotal',
  'Acciones',
];

/**
 * Formats disparos array to compact string format
 * Example: [8, 9, 10, 7, 10] -> "8-9-10-7-10"
 */
const formatDisparos = (disparos: number[]): string => {
  return disparos.join('-');
};

/**
 * Gets the display name for a stage
 */
const getEtapaNombre = (etapa: Etapa): string => {
  return ETAPAS_INFO[etapa].nombre;
};

/**
 * PuntuacionesList Component
 *
 * Displays a filterable table of tournament scores with tabs for filtering by stage.
 * Features:
 * - Tab-based filtering by stage
 * - Sortable by subtotal (descending)
 * - Actions: view detail, edit, delete (with confirmation)
 * - Empty state handling
 */
export const PuntuacionesList: React.FC<PuntuacionesListProps> = ({
  onAdd,
  onEdit,
}) => {
  // Get data from context
  const { loading, error, getParticipanteById } = useParticipantes();
  const { puntuaciones, deletePuntuacion } = usePuntuaciones();

  // Local state for filtering
  const [filtroEtapa, setFiltroEtapa] = useState<FiltroEtapa>('todas');

  // Local state for modals
  const [puntuacionDetalle, setPuntuacionDetalle] = useState<Puntuacion | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Puntuacion | null>(null);

  // Local state for operation feedback
  const [localError, setLocalError] = useState<string | null>(null);

  /**
   * Filter and sort puntuaciones
   */
  const puntuacionesFiltradas = useMemo(() => {
    // Filter by stage
    let filtered = puntuaciones;
    if (filtroEtapa !== 'todas') {
      filtered = puntuaciones.filter((p) => p.etapa === filtroEtapa);
    }

    // Sort by subtotal descending
    return [...filtered].sort((a, b) => b.subtotal - a.subtotal);
  }, [puntuaciones, filtroEtapa]);

  /**
   * Handle tab selection
   */
  const handleTabChange = useCallback((tab: FiltroEtapa) => {
    setFiltroEtapa(tab);
  }, []);

  /**
   * Handle opening detail modal
   */
  const handleVerDetalle = useCallback((puntuacion: Puntuacion) => {
    setPuntuacionDetalle(puntuacion);
  }, []);

  /**
   * Handle closing detail modal
   */
  const handleCerrarDetalle = useCallback(() => {
    setPuntuacionDetalle(null);
  }, []);

  /**
   * Handle edit action
   */
  const handleEditar = useCallback(
    (puntuacion: Puntuacion) => {
      if (onEdit) {
        onEdit(puntuacion);
      }
    },
    [onEdit]
  );

  /**
   * Handle initiating delete confirmation
   */
  const handleInitiateDelete = useCallback((puntuacion: Puntuacion) => {
    setConfirmDelete(puntuacion);
  }, []);

  /**
   * Handle canceling delete confirmation
   */
  const handleCancelDelete = useCallback(() => {
    setConfirmDelete(null);
  }, []);

  /**
   * Handle confirming and executing delete
   */
  const handleConfirmDelete = useCallback(async () => {
    if (!confirmDelete) return;

    try {
      await deletePuntuacion(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Error al eliminar puntuacion';
      setLocalError(errorMessage);
      setConfirmDelete(null);
    }
  }, [confirmDelete, deletePuntuacion]);

  /**
   * Handle clearing the local error
   */
  const handleClearLocalError = useCallback(() => {
    setLocalError(null);
  }, []);

  /**
   * Get participant name by ID
   */
  const getParticipanteNombre = useCallback(
    (participanteId: string): string => {
      const participante = getParticipanteById(participanteId);
      return participante?.nombre ?? 'Desconocido';
    },
    [getParticipanteById]
  );

  /**
   * Get participant category by ID
   */
  const getParticipanteCategoria = useCallback(
    (participanteId: string) => {
      const participante = getParticipanteById(participanteId);
      return participante?.categoria;
    },
    [getParticipanteById]
  );

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-[var(--color-light)] rounded-full animate-spin" />
          <p className="text-gray-600">Cargando puntuaciones...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Alerts */}
      {error && <Alert variant="error" message={error} />}

      {localError && (
        <Alert
          variant="error"
          message={localError}
          onClose={handleClearLocalError}
        />
      )}

      {/* Header with add button */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Puntuaciones</h2>

        {onAdd && (
          <Button variant="primary" onClick={onAdd}>
            Nueva Puntuacion
          </Button>
        )}
      </div>

      {/* Stage Filter Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex flex-wrap gap-2" aria-label="Tabs">
          {TABS.map((tab) => {
            const isActive = filtroEtapa === tab.id;
            return (
              <button
                key={String(tab.id)}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  px-4 py-2 text-sm font-medium rounded-t-lg transition-colors
                  ${
                    isActive
                      ? 'bg-[var(--color-light)] text-white'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }
                `}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      {puntuacionesFiltradas.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <svg
            className="w-16 h-16 mx-auto text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No hay puntuaciones
          </h3>
          <p className="text-gray-500 mb-4">
            {filtroEtapa !== 'todas'
              ? `No hay puntuaciones registradas para ${getEtapaNombre(filtroEtapa as Etapa)}.`
              : 'Comienza registrando la primera puntuacion del torneo.'}
          </p>
          {onAdd && filtroEtapa === 'todas' && (
            <Button variant="primary" onClick={onAdd}>
              Registrar Puntuacion
            </Button>
          )}
        </div>
      ) : (
        <>
          <Table headers={TABLE_HEADERS}>
            {puntuacionesFiltradas.map((puntuacion) => {
              const categoria = getParticipanteCategoria(puntuacion.participanteId);
              const categoriaInfo = categoria && CATEGORIAS_INFO[categoria] ? CATEGORIAS_INFO[categoria] : null;

              return (
                <TableRow key={puntuacion.id}>
                  {/* Participante */}
                  <TableCell>
                    <span className="font-medium text-gray-900">
                      {getParticipanteNombre(puntuacion.participanteId)}
                    </span>
                  </TableCell>

                  {/* Categoria */}
                  <TableCell>
                    {categoriaInfo ? (
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${categoriaInfo.colorClass}`}
                      >
                        {categoriaInfo.nombre}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>

                  {/* Etapa */}
                  <TableCell>
                    <span className="text-gray-700">
                      {getEtapaNombre(puntuacion.etapa)}
                    </span>
                  </TableCell>

                  {/* Disparos */}
                  <TableCell>
                    <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                      {formatDisparos(puntuacion.disparos)}
                    </code>
                  </TableCell>

                  {/* Cantidad X */}
                  <TableCell align="center">
                    <span className="font-medium text-amber-600">
                      {puntuacion.cantidadX}
                    </span>
                  </TableCell>

                  {/* Subtotal */}
                  <TableCell align="center">
                    <span className="font-bold text-gray-900">
                      {puntuacion.subtotal}
                    </span>
                  </TableCell>

                  {/* Acciones */}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVerDetalle(puntuacion)}
                        className="text-sm text-[var(--color-light)] hover:text-[var(--color-light-dark)] font-medium transition-colors"
                        title="Ver detalle"
                      >
                        Ver
                      </button>
                      {onEdit && (
                        <button
                          onClick={() => handleEditar(puntuacion)}
                          className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
                          title="Editar"
                        >
                          Editar
                        </button>
                      )}
                      <button
                        onClick={() => handleInitiateDelete(puntuacion)}
                        className="text-sm text-[var(--color-heavy)] hover:text-[var(--color-heavy-dark)] font-medium transition-colors"
                        title="Eliminar"
                      >
                        Eliminar
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </Table>

          {/* Results count */}
          <div className="text-sm text-gray-500 text-center">
            Mostrando {puntuacionesFiltradas.length} de {puntuaciones.length}{' '}
            puntuaciones
          </div>
        </>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={puntuacionDetalle !== null}
        onClose={handleCerrarDetalle}
        title="Detalle de Puntuacion"
        size="md"
      >
        {puntuacionDetalle && (
          <PuntuacionDetalle
            puntuacion={puntuacionDetalle}
            onClose={handleCerrarDetalle}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={confirmDelete !== null}
        onClose={handleCancelDelete}
        title="Confirmar eliminacion"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Esta seguro que desea eliminar esta puntuacion?
          </p>
          {confirmDelete && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm">
              <div>
                <span className="font-medium">Participante:</span>{' '}
                {getParticipanteNombre(confirmDelete.participanteId)}
              </div>
              <div>
                <span className="font-medium">Etapa:</span>{' '}
                {getEtapaNombre(confirmDelete.etapa)}
              </div>
              <div>
                <span className="font-medium">Subtotal:</span>{' '}
                {confirmDelete.subtotal} puntos
              </div>
            </div>
          )}
          <p className="text-sm text-gray-500">
            Esta accion no se puede deshacer.
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button variant="secondary" onClick={handleCancelDelete}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
