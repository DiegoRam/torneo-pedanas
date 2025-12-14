import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Select, type SelectOption } from '../ui/Select';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { DisparosInput } from './DisparosInput';
import { useParticipantes, usePuntuaciones } from '../../hooks';
import { validarDisparos, validarCantidadX } from '../../utils/validations';
import { calcularSubtotal, getMaxX } from '../../utils/calculations';
import type { Puntuacion, NuevaPuntuacion, Etapa, Disparos } from '../../types';
import { ETAPAS_INFO, CATEGORIAS_INFO, PUNTUACION_CONFIG } from '../../types';

/**
 * Props interface for PuntuacionForm component
 */
export interface PuntuacionFormProps {
  /** If provided, the form operates in edit mode */
  puntuacion?: Puntuacion;
  /** Callback when form is submitted successfully */
  onSave: (data: NuevaPuntuacion) => Promise<void>;
  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * Form data state interface
 */
interface FormData {
  participanteId: string;
  etapa: Etapa | '';
  disparos: number[];
  cantidadX: number;
}

/**
 * Field errors state interface
 */
interface FormErrors {
  participanteId?: string;
  etapa?: string;
  disparos?: string;
  cantidadX?: string;
}

/**
 * Initial form data based on existing puntuacion or defaults
 */
const getInitialFormData = (puntuacion?: Puntuacion): FormData => ({
  participanteId: puntuacion?.participanteId ?? '',
  etapa: puntuacion?.etapa ?? '',
  disparos: puntuacion?.disparos ?? [0, 0, 0, 0, 0],
  cantidadX: puntuacion?.cantidadX ?? 0,
});

/**
 * PuntuacionForm Component
 *
 * A controlled form for creating or editing tournament scores.
 * Features real-time validation, stage information display, and
 * integration with DisparosInput for shot entry.
 */
export const PuntuacionForm: React.FC<PuntuacionFormProps> = ({
  puntuacion,
  onSave,
  onCancel,
}) => {
  // Determine if we're in edit mode
  const isEditMode = Boolean(puntuacion);

  // Get data from hooks
  const { participantes } = useParticipantes();
  const { getEtapasDisponibles } = usePuntuaciones();

  // Form state
  const [formData, setFormData] = useState<FormData>(() => getInitialFormData(puntuacion));
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate derived values
  const subtotal = useMemo(() => calcularSubtotal(formData.disparos), [formData.disparos]);
  const maxX = useMemo(() => getMaxX(formData.disparos), [formData.disparos]);

  // Get participant options for create mode (only those with available stages)
  const participantOptions: SelectOption[] = useMemo(() => {
    if (isEditMode) {
      // In edit mode, show only the current participant
      const participante = participantes.find(p => p.id === puntuacion?.participanteId);
      if (participante) {
        return [{
          value: participante.id,
          label: `${participante.nombre} (${CATEGORIAS_INFO[participante.categoria].nombre})`,
        }];
      }
      return [];
    }

    // In create mode, filter participants with available stages
    return participantes
      .filter(participante => {
        const etapasDisponibles = getEtapasDisponibles(participante.id);
        return etapasDisponibles.length > 0;
      })
      .map(participante => ({
        value: participante.id,
        label: `${participante.nombre} (${CATEGORIAS_INFO[participante.categoria].nombre})`,
      }));
  }, [participantes, isEditMode, puntuacion, getEtapasDisponibles]);

  // Get available stages for selected participant
  const availableStages: Etapa[] = useMemo(() => {
    if (!formData.participanteId) return [];

    if (isEditMode && puntuacion) {
      // In edit mode, only allow the current stage
      return [puntuacion.etapa];
    }

    return getEtapasDisponibles(formData.participanteId);
  }, [formData.participanteId, isEditMode, puntuacion, getEtapasDisponibles]);

  // Generate stage options
  const stageOptions: SelectOption[] = useMemo(() => {
    return availableStages.map(etapa => {
      const info = ETAPAS_INFO[etapa];
      const distanceLabel = `${info.distancia}m`;

      if (etapa === 'prueba') {
        return {
          value: String(etapa),
          label: `${info.nombre} - ${distanceLabel} (No puntua)`,
        };
      }

      return {
        value: String(etapa),
        label: `${info.nombre} - ${distanceLabel}`,
      };
    });
  }, [availableStages]);

  // Get current stage info
  const currentStageInfo = useMemo(() => {
    if (!formData.etapa) return null;
    return ETAPAS_INFO[formData.etapa];
  }, [formData.etapa]);

  // Reset etapa when participanteId changes (only in create mode)
  useEffect(() => {
    if (!isEditMode && formData.participanteId) {
      // Check if current stage is still available
      if (formData.etapa && !availableStages.includes(formData.etapa as Etapa)) {
        setFormData(prev => ({ ...prev, etapa: '' }));
      }
    }
  }, [formData.participanteId, formData.etapa, availableStages, isEditMode]);

  /**
   * Validate disparos
   */
  const validateDisparos = useCallback((disparos: number[]): string | undefined => {
    const result = validarDisparos(disparos);
    return result.valid ? undefined : result.errors[0];
  }, []);

  /**
   * Validate cantidadX against disparos
   */
  const validateCantidadX = useCallback((cantidadX: number, disparos: number[]): string | undefined => {
    const result = validarCantidadX(cantidadX, disparos as Disparos);
    return result.valid ? undefined : result.errors[0];
  }, []);

  /**
   * Handle participant selection change
   */
  const handleParticipanteChange = useCallback((value: string) => {
    setFormData(prev => ({
      ...prev,
      participanteId: value,
      etapa: '', // Reset stage when participant changes
    }));
    setErrors(prev => ({ ...prev, participanteId: undefined, etapa: undefined }));
  }, []);

  /**
   * Handle stage selection change
   */
  const handleEtapaChange = useCallback((value: string) => {
    // Convert string value back to Etapa type
    const etapa: Etapa = value === 'prueba' ? 'prueba' : (parseInt(value, 10) as Etapa);
    setFormData(prev => ({ ...prev, etapa }));
    setErrors(prev => ({ ...prev, etapa: undefined }));
  }, []);

  /**
   * Handle disparos change from DisparosInput
   */
  const handleDisparosChange = useCallback((disparos: number[]) => {
    setFormData(prev => {
      // Auto-adjust cantidadX if it exceeds new maxX
      const newMaxX = getMaxX(disparos);
      const newCantidadX = prev.cantidadX > newMaxX ? newMaxX : prev.cantidadX;

      return {
        ...prev,
        disparos,
        cantidadX: newCantidadX,
      };
    });

    // Validate disparos
    const error = validateDisparos(disparos);
    setErrors(prev => ({ ...prev, disparos: error }));
  }, [validateDisparos]);

  /**
   * Handle cantidadX change
   */
  const handleCantidadXChange = useCallback((value: string) => {
    const numValue = value === '' ? 0 : parseInt(value, 10);
    const cantidadX = isNaN(numValue) ? 0 : Math.max(0, numValue);

    setFormData(prev => ({ ...prev, cantidadX }));

    // Validate cantidadX
    const error = validateCantidadX(cantidadX, formData.disparos);
    setErrors(prev => ({ ...prev, cantidadX: error }));
  }, [formData.disparos, validateCantidadX]);

  /**
   * Validate entire form before submission
   */
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Validate participanteId
    if (!formData.participanteId) {
      newErrors.participanteId = 'Debe seleccionar un participante';
    }

    // Validate etapa
    if (!formData.etapa) {
      newErrors.etapa = 'Debe seleccionar una etapa';
    }

    // Validate disparos
    const disparosError = validateDisparos(formData.disparos);
    if (disparosError) {
      newErrors.disparos = disparosError;
    }

    // Validate cantidadX
    const cantidadXError = validateCantidadX(formData.cantidadX, formData.disparos);
    if (cantidadXError) {
      newErrors.cantidadX = cantidadXError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, validateDisparos, validateCantidadX]);

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    // Prepare data for saving
    const dataToSave: NuevaPuntuacion = {
      participanteId: formData.participanteId,
      etapa: formData.etapa as Etapa,
      disparos: formData.disparos.slice(0, PUNTUACION_CONFIG.DISPAROS_POR_ETAPA) as Disparos,
      cantidadX: formData.cantidadX,
    };

    setIsSubmitting(true);

    try {
      await onSave(dataToSave);
    } catch {
      // Error handling is delegated to the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Participant and Stage Selection Section */}
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
          Informacion del Participante
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Participant Selection */}
          <Select
            label="Participante"
            value={formData.participanteId}
            onChange={handleParticipanteChange}
            options={participantOptions}
            placeholder="Seleccione un participante"
            error={errors.participanteId}
            required
            disabled={isSubmitting || isEditMode}
          />

          {/* Stage Selection */}
          <Select
            label="Etapa"
            value={formData.etapa === '' ? '' : String(formData.etapa)}
            onChange={handleEtapaChange}
            options={stageOptions}
            placeholder="Seleccione una etapa"
            error={errors.etapa}
            required
            disabled={isSubmitting || isEditMode || !formData.participanteId}
          />
        </div>
      </div>

      {/* Stage Info Display */}
      {currentStageInfo && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">
                Detalles de la Etapa
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-[var(--color-light-dark)]">
                  {currentStageInfo.distancia}m
                </span>
                <span className="text-sm text-gray-600">de distancia</span>
              </div>
            </div>

            {/* Scoring status */}
            <div>
              {currentStageInfo.puntua ? (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-green-500 text-white shadow-sm">
                  Cuenta para clasificacion
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-sm">
                  No puntua
                </span>
              )}
            </div>
          </div>

          {!currentStageInfo.puntua && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <Alert
                variant="warning"
                message="Esta etapa es de practica y NO cuenta para la clasificacion final"
              />
            </div>
          )}
        </div>
      )}

      {/* Disparos Input Section */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4 flex items-center gap-2">
          <svg className="w-4 h-4 text-[var(--color-light)]" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
          </svg>
          Disparos
          <span className="text-[var(--color-heavy)]">*</span>
        </h3>
        <DisparosInput
          disparos={formData.disparos}
          onChange={handleDisparosChange}
          disabled={isSubmitting}
          error={errors.disparos}
        />
      </div>

      {/* Cantidad X and Subtotal Section */}
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          {/* Cantidad X Input */}
          <div>
            <Input
              label="Cantidad de X (centros)"
              value={formData.cantidadX}
              onChange={handleCantidadXChange}
              type="number"
              placeholder="0"
              error={errors.cantidadX}
              disabled={isSubmitting}
              min={0}
              max={maxX}
            />
            <p className="mt-1.5 text-xs font-medium text-gray-500 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
              </svg>
              Maximo posible: <span className="font-semibold text-gray-700">{maxX}</span>
            </p>
          </div>

          {/* Subtotal Display */}
          <div className="bg-gradient-to-br from-[var(--color-light)] to-[var(--color-light-dark)] rounded-xl p-5 shadow-md text-white">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-90 mb-1">
              Subtotal de Etapa
            </p>
            <p className="text-3xl font-bold">
              {subtotal} <span className="text-lg font-medium opacity-80">/ {PUNTUACION_CONFIG.MAX_POR_ETAPA}</span>
            </p>
            <p className="text-xs mt-1 opacity-75">puntos obtenidos</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 mt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Guardando...'
            : isEditMode
              ? 'Actualizar Puntuacion'
              : 'Guardar Puntuacion'
          }
        </Button>
      </div>
    </form>
  );
};
