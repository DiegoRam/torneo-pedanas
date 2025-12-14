import React, { useId, useMemo } from 'react';
import { PUNTUACION_CONFIG } from '../../types';

/**
 * Props interface for DisparosInput component
 */
export interface DisparosInputProps {
  /** Array of 5 shot values (0-10 each) */
  disparos: number[];
  /** Callback when any shot value changes */
  onChange: (disparos: number[]) => void;
  /** Whether inputs are disabled */
  disabled?: boolean;
  /** Global error message for the component */
  error?: string;
}

/**
 * Check if a shot value is valid (0-10)
 */
const isValidShot = (value: number): boolean => {
  return (
    Number.isInteger(value) &&
    value >= PUNTUACION_CONFIG.PUNTOS_MIN &&
    value <= PUNTUACION_CONFIG.PUNTOS_MAX
  );
};

/**
 * DisparosInput - Component for entering 5 shots in a tournament stage
 *
 * Features:
 * - 5 numeric inputs for shots (0-10 points each)
 * - Real-time total calculation
 * - Visual validation with error states
 * - Full accessibility support
 */
export const DisparosInput: React.FC<DisparosInputProps> = ({
  disparos,
  onChange,
  disabled = false,
  error,
}) => {
  const groupId = useId();
  const labelId = `${groupId}-label`;

  // Ensure we always have exactly 5 values
  const normalizedDisparos = useMemo(() => {
    const result = [...disparos];
    while (result.length < PUNTUACION_CONFIG.DISPAROS_POR_ETAPA) {
      result.push(0);
    }
    return result.slice(0, PUNTUACION_CONFIG.DISPAROS_POR_ETAPA);
  }, [disparos]);

  // Calculate total and validate individual shots
  const { total, invalidIndices } = useMemo(() => {
    let sum = 0;
    const invalid: number[] = [];

    normalizedDisparos.forEach((value, index) => {
      if (!isValidShot(value)) {
        invalid.push(index);
      }
      // Only add valid values to total
      if (isValidShot(value)) {
        sum += value;
      }
    });

    return { total: sum, invalidIndices: invalid };
  }, [normalizedDisparos]);

  const hasInvalidShots = invalidIndices.length > 0;

  /**
   * Handle input change for a specific shot
   */
  const handleInputChange = (index: number, rawValue: string) => {
    // Parse the value, treating empty as 0
    const parsed = rawValue === '' ? 0 : parseInt(rawValue, 10);
    const newValue = Number.isNaN(parsed) ? 0 : parsed;

    // Create new array with updated value
    const newDisparos = [...normalizedDisparos];
    newDisparos[index] = newValue;

    onChange(newDisparos);
  };

  /**
   * Handle key down to prevent non-numeric input
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter, arrows
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (allowedKeys.includes(e.key)) {
      return;
    }

    // Allow Ctrl/Cmd combinations (copy, paste, select all)
    if (e.ctrlKey || e.metaKey) {
      return;
    }

    // Block non-numeric characters
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  /**
   * Get input classes based on state
   */
  const getInputClasses = (index: number): string => {
    const isInvalid = invalidIndices.includes(index);
    const isPerfectShot = normalizedDisparos[index] === PUNTUACION_CONFIG.PUNTOS_MAX;

    const baseClasses = `
      w-full px-2 py-2.5 text-center text-lg font-semibold rounded-lg border shadow-sm
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:border-transparent
      hover:shadow-md
    `;

    let stateClasses = '';
    if (isInvalid) {
      stateClasses = 'border-[var(--color-heavy)] focus:ring-[var(--color-heavy)] bg-red-50 text-[var(--color-heavy)]';
    } else if (isPerfectShot && !disabled) {
      stateClasses = 'border-green-400 bg-green-50 focus:ring-green-500 text-green-700 ring-2 ring-green-200';
    } else {
      stateClasses = 'border-gray-300 focus:ring-[var(--color-light)] bg-white text-gray-900';
    }

    const disabledClasses = disabled
      ? 'disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500 disabled:shadow-none'
      : '';

    return `${baseClasses} ${stateClasses} ${disabledClasses}`.replace(/\s+/g, ' ').trim();
  };

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={error ? `${groupId}-error` : undefined}
      className="w-full"
    >
      {/* Hidden label for accessibility */}
      <span id={labelId} className="sr-only">
        Ingreso de 5 disparos, valores de 0 a 10
      </span>

      {/* Grid of inputs */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {normalizedDisparos.map((value, index) => {
          const inputId = `${groupId}-disparo-${index + 1}`;
          const isInvalid = invalidIndices.includes(index);

          return (
            <div key={index} className="flex flex-col gap-1.5">
              {/* Label */}
              <label
                htmlFor={inputId}
                className="text-xs font-bold text-gray-600 text-center uppercase tracking-wider"
              >
                D{index + 1}
              </label>

              {/* Input */}
              <input
                id={inputId}
                type="number"
                inputMode="numeric"
                min={PUNTUACION_CONFIG.PUNTOS_MIN}
                max={PUNTUACION_CONFIG.PUNTOS_MAX}
                step={1}
                value={value}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                aria-label={`Disparo ${index + 1}, valor de 0 a 10`}
                aria-invalid={isInvalid ? 'true' : 'false'}
                className={getInputClasses(index)}
              />
            </div>
          );
        })}
      </div>

      {/* Total display */}
      <div className="mt-4 flex items-center justify-end">
        <div
          className={`
            px-4 py-2 rounded-lg shadow-sm border transition-all duration-200
            ${hasInvalidShots || error
              ? 'bg-red-50 text-[var(--color-heavy)] border-red-200'
              : 'bg-gradient-to-br from-blue-50 to-blue-100 text-[var(--color-light-dark)] border-blue-200'
            }
          `}
        >
          <span className="text-xs font-medium text-gray-600 uppercase tracking-wide block mb-0.5">
            Subtotal
          </span>
          <span className="text-xl font-bold">
            {total} <span className="text-sm font-normal opacity-75">/ {PUNTUACION_CONFIG.MAX_POR_ETAPA}</span>
          </span>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p
          id={`${groupId}-error`}
          className="mt-2 text-sm text-[var(--color-heavy)]"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
};
