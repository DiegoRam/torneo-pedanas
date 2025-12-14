/**
 * Validation utilities for Torneo de Tiro App
 *
 * Pure validation functions that return ValidationResult objects
 * with detailed error messages for user feedback.
 */

import type {
  Participante,
  Puntuacion,
  NuevoParticipante,
  NuevaPuntuacion,
  Disparos,
  Etapa,
  Categoria,
  ValidationResult,
} from '../types';
import { PUNTUACION_CONFIG, CATEGORIAS, ETAPAS_ORDEN } from '../types';

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Error messages following PRD specifications
 */
export const ERROR_MESSAGES = {
  // Participantes
  E001: 'El DNI ingresado ya existe en el sistema',
  E002: 'Debe completar todos los campos obligatorios',
  E006: 'No se puede eliminar participante con puntuaciones cargadas',
  NOMBRE_VACIO: 'El nombre no puede estar vacio',
  NOMBRE_MUY_CORTO: 'El nombre debe tener al menos 2 caracteres',
  DNI_VACIO: 'El DNI no puede estar vacio',
  DNI_INVALIDO: 'El DNI debe contener solo numeros',
  CATEGORIA_INVALIDA: 'Debe seleccionar una categoria valida',
  CATEGORIA_CON_PUNTUACIONES: 'No se puede cambiar la categoria si el participante tiene puntuaciones cargadas',
  EMAIL_INVALIDO: 'El formato del email no es valido',
  TELEFONO_INVALIDO: 'El telefono debe contener solo numeros',

  // Puntuaciones
  E003: 'El participante ya tiene puntuacion en esta etapa',
  E004: 'Los disparos deben estar entre 0 y 10',
  E005: 'La cantidad de X no puede ser mayor a 5 (uno por disparo)',
  PARTICIPANTE_REQUERIDO: 'Debe seleccionar un participante',
  ETAPA_REQUERIDA: 'Debe seleccionar una etapa',
  ETAPA_INVALIDA: 'La etapa seleccionada no es valida',
  DISPAROS_INCOMPLETOS: 'Debe ingresar los 5 disparos',
  DISPARO_INVALIDO: 'Cada disparo debe ser un numero entre 0 y 10',
  X_NEGATIVO: 'La cantidad de X no puede ser negativa',
} as const;

// =============================================================================
// DNI VALIDATION
// =============================================================================

/**
 * Validate DNI format
 * - Must not be empty
 * - Must contain only numbers (basic validation)
 */
export function validarDNI(dni: string): ValidationResult {
  const errors: string[] = [];

  if (!dni || dni.trim() === '') {
    errors.push(ERROR_MESSAGES.DNI_VACIO);
    return { valid: false, errors };
  }

  const dniTrimmed = dni.trim();

  // Basic validation: only numbers
  if (!/^\d+$/.test(dniTrimmed)) {
    errors.push(ERROR_MESSAGES.DNI_INVALIDO);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check if DNI is unique among existing participants
 * @param dni DNI to check
 * @param participantes Existing participants
 * @param excludeId Optional participant ID to exclude (for updates)
 */
export function validarDNIUnico(
  dni: string,
  participantes: Participante[],
  excludeId?: string
): ValidationResult {
  const exists = participantes.some(
    (p) => p.dni === dni.trim() && p.id !== excludeId
  );

  return {
    valid: !exists,
    errors: exists ? [ERROR_MESSAGES.E001] : [],
  };
}

// =============================================================================
// PARTICIPANTE VALIDATION
// =============================================================================

/**
 * Validate participant name
 */
export function validarNombre(nombre: string): ValidationResult {
  const errors: string[] = [];

  if (!nombre || nombre.trim() === '') {
    errors.push(ERROR_MESSAGES.NOMBRE_VACIO);
    return { valid: false, errors };
  }

  if (nombre.trim().length < 2) {
    errors.push(ERROR_MESSAGES.NOMBRE_MUY_CORTO);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate category
 */
export function validarCategoria(categoria: string): ValidationResult {
  const valid = CATEGORIAS.includes(categoria as Categoria);
  return {
    valid,
    errors: valid ? [] : [ERROR_MESSAGES.CATEGORIA_INVALIDA],
  };
}

/**
 * Validate email format (optional field)
 */
export function validarEmail(email?: string): ValidationResult {
  if (!email || email.trim() === '') {
    return { valid: true, errors: [] }; // Optional field
  }

  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = emailRegex.test(email.trim());

  return {
    valid,
    errors: valid ? [] : [ERROR_MESSAGES.EMAIL_INVALIDO],
  };
}

/**
 * Validate phone number (optional field)
 */
export function validarTelefono(telefono?: string): ValidationResult {
  if (!telefono || telefono.trim() === '') {
    return { valid: true, errors: [] }; // Optional field
  }

  // Allow numbers, spaces, dashes, parentheses, and plus sign
  const phoneRegex = /^[\d\s\-()+ ]+$/;
  const valid = phoneRegex.test(telefono.trim());

  return {
    valid,
    errors: valid ? [] : [ERROR_MESSAGES.TELEFONO_INVALIDO],
  };
}

/**
 * Validate a complete participant object for creation
 */
export function validarParticipante(
  data: NuevoParticipante,
  participantesExistentes: Participante[] = []
): ValidationResult {
  const errors: string[] = [];

  // Validate nombre
  const nombreResult = validarNombre(data.nombre);
  errors.push(...nombreResult.errors);

  // Validate DNI format
  const dniResult = validarDNI(data.dni);
  errors.push(...dniResult.errors);

  // Validate DNI uniqueness (only if format is valid)
  if (dniResult.valid) {
    const dniUnicoResult = validarDNIUnico(data.dni, participantesExistentes);
    errors.push(...dniUnicoResult.errors);
  }

  // Validate categoria
  const categoriaResult = validarCategoria(data.categoria);
  errors.push(...categoriaResult.errors);

  // Validate optional fields
  const emailResult = validarEmail(data.email);
  errors.push(...emailResult.errors);

  const telefonoResult = validarTelefono(data.telefono);
  errors.push(...telefonoResult.errors);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate participant update
 * Checks if category change is allowed (no scores recorded)
 */
export function validarActualizacionParticipante(
  id: string,
  updates: Partial<NuevoParticipante>,
  participantesExistentes: Participante[],
  puntuacionesExistentes: Puntuacion[]
): ValidationResult {
  const errors: string[] = [];
  const participanteActual = participantesExistentes.find((p) => p.id === id);

  if (!participanteActual) {
    return { valid: false, errors: ['Participante no encontrado'] };
  }

  // Validate nombre if provided
  if (updates.nombre !== undefined) {
    const nombreResult = validarNombre(updates.nombre);
    errors.push(...nombreResult.errors);
  }

  // Validate DNI if provided
  if (updates.dni !== undefined) {
    const dniResult = validarDNI(updates.dni);
    errors.push(...dniResult.errors);

    if (dniResult.valid) {
      const dniUnicoResult = validarDNIUnico(updates.dni, participantesExistentes, id);
      errors.push(...dniUnicoResult.errors);
    }
  }

  // Validate categoria change
  if (updates.categoria !== undefined && updates.categoria !== participanteActual.categoria) {
    const hasPuntuaciones = puntuacionesExistentes.some(
      (p) => p.participanteId === id
    );
    if (hasPuntuaciones) {
      errors.push(ERROR_MESSAGES.CATEGORIA_CON_PUNTUACIONES);
    } else {
      const categoriaResult = validarCategoria(updates.categoria);
      errors.push(...categoriaResult.errors);
    }
  }

  // Validate optional fields if provided
  if (updates.email !== undefined) {
    const emailResult = validarEmail(updates.email);
    errors.push(...emailResult.errors);
  }

  if (updates.telefono !== undefined) {
    const telefonoResult = validarTelefono(updates.telefono);
    errors.push(...telefonoResult.errors);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check if a participant can be deleted
 */
export function puedeEliminarParticipante(
  participanteId: string,
  puntuaciones: Puntuacion[]
): ValidationResult {
  const hasPuntuaciones = puntuaciones.some(
    (p) => p.participanteId === participanteId
  );

  return {
    valid: !hasPuntuaciones,
    errors: hasPuntuaciones ? [ERROR_MESSAGES.E006] : [],
  };
}

// =============================================================================
// DISPAROS VALIDATION
// =============================================================================

/**
 * Validate a single shot value
 */
export function validarDisparo(disparo: number): ValidationResult {
  const valid =
    typeof disparo === 'number' &&
    !isNaN(disparo) &&
    disparo >= PUNTUACION_CONFIG.PUNTOS_MIN &&
    disparo <= PUNTUACION_CONFIG.PUNTOS_MAX &&
    Number.isInteger(disparo);

  return {
    valid,
    errors: valid ? [] : [ERROR_MESSAGES.DISPARO_INVALIDO],
  };
}

/**
 * Validate array of 5 shots
 */
export function validarDisparos(disparos: number[]): ValidationResult {
  const errors: string[] = [];

  // Check array length
  if (!disparos || disparos.length !== PUNTUACION_CONFIG.DISPAROS_POR_ETAPA) {
    errors.push(ERROR_MESSAGES.DISPAROS_INCOMPLETOS);
    return { valid: false, errors };
  }

  // Validate each shot
  const invalidShots = disparos.filter((d) => !validarDisparo(d).valid);
  if (invalidShots.length > 0) {
    errors.push(ERROR_MESSAGES.E004);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate X count against shots
 * X count cannot exceed the number of shots (5)
 */
export function validarCantidadX(
  cantidadX: number,
  disparos: Disparos | number[]
): ValidationResult {
  const errors: string[] = [];

  if (cantidadX < 0) {
    errors.push(ERROR_MESSAGES.X_NEGATIVO);
    return { valid: false, errors };
  }

  // Maximum X is the number of shots (5)
  const maxX = disparos.length;
  if (cantidadX > maxX) {
    errors.push(ERROR_MESSAGES.E005);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// =============================================================================
// PUNTUACION VALIDATION
// =============================================================================

/**
 * Validate stage selection
 */
export function validarEtapa(etapa: Etapa): ValidationResult {
  const valid = ETAPAS_ORDEN.includes(etapa);
  return {
    valid,
    errors: valid ? [] : [ERROR_MESSAGES.ETAPA_INVALIDA],
  };
}

/**
 * Check if a stage is already recorded for a participant
 */
export function validarEtapaUnica(
  participanteId: string,
  etapa: Etapa,
  puntuacionesExistentes: Puntuacion[],
  excludeId?: string
): ValidationResult {
  const exists = puntuacionesExistentes.some(
    (p) =>
      p.participanteId === participanteId &&
      p.etapa === etapa &&
      p.id !== excludeId
  );

  return {
    valid: !exists,
    errors: exists ? [ERROR_MESSAGES.E003] : [],
  };
}

/**
 * Validate a complete score object for creation
 */
export function validarPuntuacion(
  data: NuevaPuntuacion,
  participantes: Participante[],
  puntuacionesExistentes: Puntuacion[] = []
): ValidationResult {
  const errors: string[] = [];

  // Validate participante exists
  if (!data.participanteId) {
    errors.push(ERROR_MESSAGES.PARTICIPANTE_REQUERIDO);
  } else {
    const participanteExists = participantes.some(
      (p) => p.id === data.participanteId
    );
    if (!participanteExists) {
      errors.push('Participante no encontrado');
    }
  }

  // Validate etapa
  if (data.etapa === undefined || data.etapa === null) {
    errors.push(ERROR_MESSAGES.ETAPA_REQUERIDA);
  } else {
    const etapaResult = validarEtapa(data.etapa);
    errors.push(...etapaResult.errors);

    // Check for duplicate stage
    if (etapaResult.valid && data.participanteId) {
      const etapaUnicaResult = validarEtapaUnica(
        data.participanteId,
        data.etapa,
        puntuacionesExistentes
      );
      errors.push(...etapaUnicaResult.errors);
    }
  }

  // Validate disparos
  const disparosResult = validarDisparos(data.disparos);
  errors.push(...disparosResult.errors);

  // Validate cantidadX (only if disparos are valid)
  if (disparosResult.valid) {
    const xResult = validarCantidadX(data.cantidadX, data.disparos);
    errors.push(...xResult.errors);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate score update
 */
export function validarActualizacionPuntuacion(
  id: string,
  updates: Partial<NuevaPuntuacion>,
  puntuacionActual: Puntuacion,
  participantes: Participante[],
  puntuacionesExistentes: Puntuacion[]
): ValidationResult {
  const errors: string[] = [];

  // Validate participante if changing
  if (updates.participanteId !== undefined) {
    const participanteExists = participantes.some(
      (p) => p.id === updates.participanteId
    );
    if (!participanteExists) {
      errors.push('Participante no encontrado');
    }
  }

  // Validate etapa if changing
  if (updates.etapa !== undefined && updates.etapa !== puntuacionActual.etapa) {
    const etapaResult = validarEtapa(updates.etapa);
    errors.push(...etapaResult.errors);

    if (etapaResult.valid) {
      const participanteId = updates.participanteId || puntuacionActual.participanteId;
      const etapaUnicaResult = validarEtapaUnica(
        participanteId,
        updates.etapa,
        puntuacionesExistentes,
        id
      );
      errors.push(...etapaUnicaResult.errors);
    }
  }

  // Validate disparos if provided
  if (updates.disparos !== undefined) {
    const disparosResult = validarDisparos(updates.disparos);
    errors.push(...disparosResult.errors);

    // Validate X count against new disparos
    if (disparosResult.valid) {
      const cantidadX = updates.cantidadX ?? puntuacionActual.cantidadX;
      const xResult = validarCantidadX(cantidadX, updates.disparos);
      errors.push(...xResult.errors);
    }
  }

  // Validate cantidadX if provided (with current or new disparos)
  if (updates.cantidadX !== undefined && updates.disparos === undefined) {
    const xResult = validarCantidadX(updates.cantidadX, puntuacionActual.disparos);
    errors.push(...xResult.errors);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Combine multiple validation results into one
 */
export function combineValidations(...results: ValidationResult[]): ValidationResult {
  const allErrors = results.flatMap((r) => r.errors);
  return {
    valid: allErrors.length === 0,
    errors: allErrors,
  };
}

/**
 * Create a validation result from a condition
 */
export function createValidation(
  condition: boolean,
  errorMessage: string
): ValidationResult {
  return {
    valid: condition,
    errors: condition ? [] : [errorMessage],
  };
}

/**
 * Sanitize string input (trim whitespace)
 */
export function sanitizeString(value: string | undefined): string {
  return value?.trim() || '';
}

/**
 * Sanitize number input
 */
export function sanitizeNumber(value: unknown, defaultValue = 0): number {
  if (typeof value === 'number' && !isNaN(value)) {
    return Math.floor(value);
  }
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Parse and validate disparos from form input
 */
export function parseDisparos(inputs: (string | number)[]): {
  disparos: Disparos;
  valid: boolean;
} {
  const disparos: number[] = inputs.map((v) => sanitizeNumber(v, 0));

  // Ensure we have exactly 5 values
  while (disparos.length < 5) {
    disparos.push(0);
  }

  const result = disparos.slice(0, 5) as Disparos;
  const validation = validarDisparos(result);

  return {
    disparos: result,
    valid: validation.valid,
  };
}
