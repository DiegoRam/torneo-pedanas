import React, { useState, useMemo, useCallback } from 'react';
import { useParticipantes, type CategoriaFilter } from '../../hooks';
import { Button, Input, Select, Modal, Alert } from '../ui';
import type { SelectOption } from '../ui/Select';
import { ParticipanteForm } from './ParticipanteForm';
import { ParticipanteCard } from './ParticipanteCard';
import type { Participante, NuevoParticipante } from '../../types';

/**
 * Category filter options for the Select component
 */
const FILTRO_OPTIONS: SelectOption[] = [
  { value: 'todos', label: 'Todas las categorias' },
  { value: 'light', label: 'Light (.22 LR)' },
  { value: 'heavy', label: 'Heavy (.380-.45 ACP)' },
];

/**
 * ParticipantesList Component
 *
 * Displays a filterable and searchable list of tournament participants.
 * Provides functionality to add, edit, and delete participants.
 */
export const ParticipantesList: React.FC = () => {
  // Get data and actions from hooks
  const {
    participantes,
    loading,
    error,
    addParticipante,
    updateParticipante,
    deleteParticipante,
    searchAndFilter,
  } = useParticipantes();

  // Local state for filtering
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaFilter>('todos');
  const [busqueda, setBusqueda] = useState<string>('');

  // Local state for modals
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [participanteEditar, setParticipanteEditar] = useState<Participante | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Participante | null>(null);

  // Local state for operation feedback
  const [localError, setLocalError] = useState<string | null>(null);

  /**
   * Filter participants by category and search term using the new hook function
   */
  const participantesFiltrados = useMemo(() => {
    return searchAndFilter(filtroCategoria, busqueda);
  }, [searchAndFilter, filtroCategoria, busqueda]);

  /**
   * Handle opening the modal for creating a new participant
   */
  const handleNuevoParticipante = useCallback(() => {
    setParticipanteEditar(null);
    setModalAbierto(true);
    setLocalError(null);
  }, []);

  /**
   * Handle opening the modal for editing a participant
   */
  const handleEditarParticipante = useCallback((participante: Participante) => {
    setParticipanteEditar(participante);
    setModalAbierto(true);
    setLocalError(null);
  }, []);

  /**
   * Handle closing the form modal
   */
  const handleCerrarModal = useCallback(() => {
    setModalAbierto(false);
    setParticipanteEditar(null);
    setLocalError(null);
  }, []);

  /**
   * Handle saving a participant (create or update)
   */
  const handleSaveParticipante = useCallback(
    async (data: NuevoParticipante) => {
      try {
        if (participanteEditar) {
          // Update existing participant
          await updateParticipante({
            id: participanteEditar.id,
            ...data,
          });
        } else {
          // Create new participant
          await addParticipante(data);
        }
        handleCerrarModal();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error al guardar participante';
        setLocalError(errorMessage);
        throw err; // Re-throw to let the form handle the error state
      }
    },
    [participanteEditar, addParticipante, updateParticipante, handleCerrarModal]
  );

  /**
   * Handle initiating delete confirmation
   */
  const handleInitiateDelete = useCallback((participante: Participante) => {
    setConfirmDelete(participante);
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
      await deleteParticipante(confirmDelete.id, true);
      setConfirmDelete(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar participante';
      setLocalError(errorMessage);
      setConfirmDelete(null);
    }
  }, [confirmDelete, deleteParticipante]);

  /**
   * Handle clearing the local error
   */
  const handleClearLocalError = useCallback(() => {
    setLocalError(null);
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-[var(--color-light)] rounded-full animate-spin" />
          <p className="text-gray-600">Cargando participantes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Alerts */}
      {error && (
        <Alert
          variant="error"
          message={error}
        />
      )}

      {localError && (
        <Alert
          variant="error"
          message={localError}
          onClose={handleClearLocalError}
        />
      )}

      {/* Header with filters and actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end flex-1">
          <div className="w-full sm:w-48">
            <Select
              label="Filtrar por categoria"
              value={filtroCategoria}
              onChange={(value) => setFiltroCategoria(value as CategoriaFilter)}
              options={FILTRO_OPTIONS}
            />
          </div>

          <div className="w-full sm:w-64">
            <Input
              label="Buscar"
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar por nombre o DNI..."
            />
          </div>
        </div>

        {/* New Participant Button */}
        <div className="flex-shrink-0">
          <Button
            variant="primary"
            onClick={handleNuevoParticipante}
          >
            Nuevo Participante
          </Button>
        </div>
      </div>

      {/* Participants List */}
      {participantesFiltrados.length === 0 ? (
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No hay participantes
          </h3>
          <p className="text-gray-500 mb-4">
            {busqueda.trim() || filtroCategoria !== 'todos'
              ? 'No se encontraron participantes con los filtros aplicados.'
              : 'Comienza agregando el primer participante al torneo.'}
          </p>
          {!busqueda.trim() && filtroCategoria === 'todos' && (
            <Button variant="primary" onClick={handleNuevoParticipante}>
              Agregar Participante
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {participantesFiltrados.map((participante) => (
            <ParticipanteCard
              key={participante.id}
              participante={participante}
              onEdit={handleEditarParticipante}
              onDelete={handleInitiateDelete}
            />
          ))}
        </div>
      )}

      {/* Results count */}
      {participantes.length > 0 && (
        <div className="text-sm text-gray-500 text-center">
          Mostrando {participantesFiltrados.length} de {participantes.length} participantes
        </div>
      )}

      {/* Form Modal (Create/Edit) */}
      <Modal
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        title={participanteEditar ? 'Editar Participante' : 'Nuevo Participante'}
        size="md"
      >
        <ParticipanteForm
          participante={participanteEditar ?? undefined}
          onSave={handleSaveParticipante}
          onCancel={handleCerrarModal}
        />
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
            Esta seguro que desea eliminar al participante{' '}
            <span className="font-semibold">{confirmDelete?.nombre}</span>?
          </p>
          <p className="text-sm text-gray-500">
            Esta accion eliminara tambien todas las puntuaciones asociadas y no se puede deshacer.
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
