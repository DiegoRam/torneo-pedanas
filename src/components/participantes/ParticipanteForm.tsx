import React, { useState, useCallback, useMemo } from 'react';
import { Input } from '../ui/Input';
import { Select, type SelectOption } from '../ui/Select';
import { Button } from '../ui/Button';
import { validarNombre, validarDNI, validarEmail, validarTelefono } from '../../utils/validations';
import type { Participante, NuevoParticipante, Categoria } from '../../types';
import { CATEGORIAS_INFO, CATEGORIAS } from '../../types';

/**
 * Props interface for ParticipanteForm component
 */
export interface ParticipanteFormProps {
  /** If provided, the form operates in edit mode */
  participante?: Participante;
  /** Callback when form is submitted successfully */
  onSave: (data: NuevoParticipante) => Promise<void>;
  /** Callback when form is cancelled */
  onCancel: () => void;
}

/**
 * Form data state interface
 */
interface FormData {
  nombre: string;
  dni: string;
  categoria: Categoria;
  club: string;
  telefono: string;
  email: string;
}

/**
 * Field errors state interface
 */
interface FormErrors {
  nombre?: string;
  dni?: string;
  categoria?: string;
  club?: string;
  telefono?: string;
  email?: string;
}

/**
 * Initial form data based on existing participant or defaults
 */
const getInitialFormData = (participante?: Participante): FormData => ({
  nombre: participante?.nombre ?? '',
  dni: participante?.dni ?? '',
  categoria: participante?.categoria ?? 'light',
  club: participante?.club ?? '',
  telefono: participante?.telefono ?? '',
  email: participante?.email ?? '',
});

/**
 * ParticipanteForm Component
 *
 * A controlled form for creating or editing tournament participants.
 * Features real-time validation and proper error handling.
 */
export const ParticipanteForm: React.FC<ParticipanteFormProps> = ({
  participante,
  onSave,
  onCancel,
}) => {
  // Determine if we're in edit mode
  const isEditMode = Boolean(participante);

  // Form state
  const [formData, setFormData] = useState<FormData>(() => getInitialFormData(participante));
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate category options from CATEGORIAS_INFO
  const categoryOptions: SelectOption[] = useMemo(() =>
    CATEGORIAS.map((cat) => ({
      value: cat,
      label: `${CATEGORIAS_INFO[cat].nombre} (${CATEGORIAS_INFO[cat].calibres})`,
    })),
    []
  );

  /**
   * Validate a single field and update errors state
   */
  const validateField = useCallback((field: keyof FormData, value: string): string | undefined => {
    switch (field) {
      case 'nombre': {
        const result = validarNombre(value);
        return result.valid ? undefined : result.errors[0];
      }
      case 'dni': {
        const result = validarDNI(value);
        return result.valid ? undefined : result.errors[0];
      }
      case 'email': {
        const result = validarEmail(value);
        return result.valid ? undefined : result.errors[0];
      }
      case 'telefono': {
        const result = validarTelefono(value);
        return result.valid ? undefined : result.errors[0];
      }
      default:
        return undefined;
    }
  }, []);

  /**
   * Handle field change with real-time validation
   */
  const handleFieldChange = useCallback((field: keyof FormData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Validate on change for fields that have validation
    const error = validateField(field, value);
    setErrors(prev => ({ ...prev, [field]: error }));
  }, [validateField]);

  /**
   * Validate entire form before submission
   */
  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Validate required fields
    const nombreError = validateField('nombre', formData.nombre);
    if (nombreError) newErrors.nombre = nombreError;

    const dniError = validateField('dni', formData.dni);
    if (dniError) newErrors.dni = dniError;

    // Validate optional fields if they have values
    if (formData.email) {
      const emailError = validateField('email', formData.email);
      if (emailError) newErrors.email = emailError;
    }

    if (formData.telefono) {
      const telefonoError = validateField('telefono', formData.telefono);
      if (telefonoError) newErrors.telefono = telefonoError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, validateField]);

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
    const dataToSave: NuevoParticipante = {
      nombre: formData.nombre.trim(),
      dni: formData.dni.trim(),
      categoria: formData.categoria,
      ...(formData.club.trim() && { club: formData.club.trim() }),
      ...(formData.telefono.trim() && { telefono: formData.telefono.trim() }),
      ...(formData.email.trim() && { email: formData.email.trim() }),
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
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Required Fields Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Nombre completo"
          value={formData.nombre}
          onChange={handleFieldChange('nombre')}
          error={errors.nombre}
          placeholder="Ingrese el nombre del participante"
          required
          disabled={isSubmitting}
        />

        <Input
          label="DNI"
          value={formData.dni}
          onChange={handleFieldChange('dni')}
          error={errors.dni}
          placeholder="Ingrese el DNI"
          required
          disabled={isSubmitting}
        />
      </div>

      {/* Category Selection */}
      <Select
        label="Categoria"
        value={formData.categoria}
        onChange={handleFieldChange('categoria') as (value: string) => void}
        options={categoryOptions}
        error={errors.categoria}
        required
        disabled={isSubmitting}
      />

      {/* Optional Fields Section */}
      <div className="border-t border-gray-200 pt-4 mt-4">
        <p className="text-sm text-gray-500 mb-3">Campos opcionales</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Club"
            value={formData.club}
            onChange={handleFieldChange('club')}
            error={errors.club}
            placeholder="Club o institucion"
            disabled={isSubmitting}
          />

          <Input
            label="Telefono"
            value={formData.telefono}
            onChange={handleFieldChange('telefono')}
            error={errors.telefono}
            placeholder="Numero de telefono"
            type="tel"
            disabled={isSubmitting}
          />
        </div>

        <div className="mt-4">
          <Input
            label="Email"
            value={formData.email}
            onChange={handleFieldChange('email')}
            error={errors.email}
            placeholder="correo@ejemplo.com"
            type="email"
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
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
              ? 'Actualizar Participante'
              : 'Crear Participante'
          }
        </Button>
      </div>
    </form>
  );
};
