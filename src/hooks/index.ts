/**
 * Custom Hooks - Barrel Export
 *
 * Re-exports all custom hooks from a single entry point for convenient imports.
 *
 * @example
 * ```tsx
 * import {
 *   useParticipantes,
 *   usePuntuaciones,
 *   useClasificacion,
 *   useExcel
 * } from '@/hooks';
 * ```
 */

// Participant management hook
export { useParticipantes, default as useParticipantesDefault } from './useParticipantes';
export type { CategoriaFilter } from './useParticipantes';

// Score management hook
export { usePuntuaciones, default as usePuntuacionesDefault } from './usePuntuaciones';
export type { ScoreSummary } from './usePuntuaciones';

// Classification and ranking hook
export { useClasificacion, default as useClasificacionDefault } from './useClasificacion';
export type { ExtendedEstadisticas, CategorySummary } from './useClasificacion';

// Excel import/export hook
export { useExcel, default as useExcelDefault } from './useExcel';
export type { ImportResult, ExportOptions } from './useExcel';
