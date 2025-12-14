/**
 * PuntuacionesPage - Score Management Page
 *
 * Page for managing tournament scores. Includes the scores list
 * and modal functionality for creating and editing scores.
 */

import React, { useState, useCallback } from 'react';
import { PuntuacionesList, PuntuacionForm } from '../components/puntuaciones';
import { Modal } from '../components/ui/Modal';
import { Alert } from '../components/ui/Alert';
import { usePuntuaciones } from '../hooks';
import type { Puntuacion, NuevaPuntuacion } from '../types';

/**
 * PuntuacionesPage Component
 *
 * Pagina wrapper para el registro y gestion de puntuaciones del torneo.
 */
export const PuntuacionesPage: React.FC = () => {
  // Get actions from context
  const { addPuntuacion, updatePuntuacion } = usePuntuaciones();

  // Local state for modal control
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [puntuacionEditar, setPuntuacionEditar] = useState<Puntuacion | null>(null);

  // Local state for operation feedback
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  /**
   * Handle opening the modal for creating a new score
   */
  const handleAbrirModalCrear = useCallback(() => {
    setPuntuacionEditar(null);
    setModalAbierto(true);
    setLocalError(null);
    setSuccessMessage(null);
  }, []);

  /**
   * Handle opening the modal for editing a score
   */
  const handleAbrirModalEditar = useCallback((puntuacion: Puntuacion) => {
    setPuntuacionEditar(puntuacion);
    setModalAbierto(true);
    setLocalError(null);
    setSuccessMessage(null);
  }, []);

  /**
   * Handle closing the modal
   */
  const handleCerrarModal = useCallback(() => {
    setModalAbierto(false);
    setPuntuacionEditar(null);
    setLocalError(null);
  }, []);

  /**
   * Handle saving a score (create or update)
   */
  const handleSave = useCallback(
    async (data: NuevaPuntuacion) => {
      try {
        if (puntuacionEditar) {
          // Update existing score
          await updatePuntuacion({
            id: puntuacionEditar.id,
            ...data,
          });
          setSuccessMessage('Puntuacion actualizada correctamente');
        } else {
          // Create new score
          await addPuntuacion(data);
          setSuccessMessage('Puntuacion registrada correctamente');
        }
        handleCerrarModal();

        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccessMessage(null);
        }, 3000);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Error al guardar puntuacion';
        setLocalError(errorMessage);
        throw err; // Re-throw to let the form handle the error state
      }
    },
    [puntuacionEditar, addPuntuacion, updatePuntuacion, handleCerrarModal]
  );

  /**
   * Handle clearing the local error
   */
  const handleClearLocalError = useCallback(() => {
    setLocalError(null);
  }, []);

  /**
   * Handle clearing the success message
   */
  const handleClearSuccessMessage = useCallback(() => {
    setSuccessMessage(null);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Registro de Puntuaciones
        </h1>
        <p className="mt-2 text-gray-600">
          Registra las puntuaciones de cada participante por etapa. Recuerda que la
          etapa de Prueba no cuenta para la clasificacion final.
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <Alert
          variant="success"
          message={successMessage}
          onClose={handleClearSuccessMessage}
        />
      )}

      {/* Error Message */}
      {localError && (
        <Alert
          variant="error"
          message={localError}
          onClose={handleClearLocalError}
        />
      )}

      {/* Scores List Component */}
      <PuntuacionesList onAdd={handleAbrirModalCrear} onEdit={handleAbrirModalEditar} />

      {/* Score Form Modal */}
      <Modal
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        title={puntuacionEditar ? 'Editar Puntuacion' : 'Nueva Puntuacion'}
        size="lg"
      >
        <PuntuacionForm
          puntuacion={puntuacionEditar ?? undefined}
          onSave={handleSave}
          onCancel={handleCerrarModal}
        />
      </Modal>
    </div>
  );
};
