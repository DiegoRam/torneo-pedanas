/**
 * useExcel Hook
 *
 * Custom hook for Excel import/export operations with additional
 * functionality like backup management and export history.
 */

import { useState, useCallback, useMemo } from 'react';
import { useTorneo } from '../context/TorneoContext';

/**
 * Result of an import operation
 */
export interface ImportResult {
  /** Number of participants imported */
  participantesImportados: number;
  /** Number of scores imported */
  puntuacionesImportadas: number;
  /** Whether the import was successful */
  success: boolean;
  /** Error message if import failed */
  errorMessage?: string;
}

/**
 * Export options
 */
export interface ExportOptions {
  /** Custom filename (without extension) */
  filename?: string;
  /** Include timestamp in filename */
  includeTimestamp?: boolean;
}

/**
 * Custom hook for Excel import/export operations
 *
 * @returns Object containing Excel operations and state
 *
 * @example
 * ```tsx
 * const {
 *   loading,
 *   error,
 *   lastExportDate,
 *   exportarExcel,
 *   importarExcel,
 *   createBackup
 * } = useExcel();
 *
 * // Export with default filename
 * exportarExcel();
 *
 * // Export with custom filename
 * exportarExcel({ filename: 'torneo-2024' });
 *
 * // Create backup
 * createBackup();
 * ```
 */
export function useExcel() {
  const {
    exportToExcel,
    createBackup: contextCreateBackup,
    importFromExcel,
    clearAllData: contextClearAllData,
    loading: contextLoading,
    error: contextError,
  } = useTorneo();

  // Local state for tracking operations
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [lastExportDate, setLastExportDate] = useState<Date | null>(() => {
    // Try to restore from localStorage
    const stored = localStorage.getItem('torneo_last_export');
    return stored ? new Date(stored) : null;
  });
  const [lastImportDate, setLastImportDate] = useState<Date | null>(() => {
    const stored = localStorage.getItem('torneo_last_import');
    return stored ? new Date(stored) : null;
  });
  const [lastBackupDate, setLastBackupDate] = useState<Date | null>(() => {
    const stored = localStorage.getItem('torneo_last_backup');
    return stored ? new Date(stored) : null;
  });

  /**
   * Export tournament data to Excel file
   *
   * @param options - Export options (filename, timestamp)
   *
   * @example
   * ```tsx
   * // Default export
   * exportarExcel();
   *
   * // Custom filename
   * exportarExcel({ filename: 'mi-torneo' });
   *
   * // With timestamp
   * exportarExcel({ filename: 'torneo', includeTimestamp: true });
   * ```
   */
  const exportarExcel = useCallback(
    (options?: ExportOptions): void => {
      setIsExporting(true);

      try {
        let filename = options?.filename;

        if (options?.includeTimestamp && filename) {
          const timestamp = new Date()
            .toISOString()
            .slice(0, 19)
            .replace(/[T:]/g, '-');
          filename = `${filename}_${timestamp}`;
        }

        exportToExcel(filename);

        const now = new Date();
        setLastExportDate(now);
        localStorage.setItem('torneo_last_export', now.toISOString());
      } finally {
        setIsExporting(false);
      }
    },
    [exportToExcel]
  );

  /**
   * Import tournament data from an Excel file
   *
   * @param file - The Excel file to import
   * @param overwrite - Whether to overwrite existing data (default: false)
   * @returns Promise with import results
   *
   * @example
   * ```tsx
   * // Import without overwriting
   * const result = await importarExcel(file);
   *
   * // Import and overwrite existing data
   * const result = await importarExcel(file, true);
   *
   * if (result.success) {
   *   console.log(`Imported ${result.participantesImportados} participants`);
   * }
   * ```
   */
  const importarExcel = useCallback(
    async (file: File, overwrite = false): Promise<ImportResult> => {
      setIsImporting(true);

      try {
        const result = await importFromExcel(file, overwrite);

        const now = new Date();
        setLastImportDate(now);
        localStorage.setItem('torneo_last_import', now.toISOString());

        return {
          ...result,
          success: true,
        };
      } catch (error) {
        return {
          participantesImportados: 0,
          puntuacionesImportadas: 0,
          success: false,
          errorMessage:
            error instanceof Error ? error.message : 'Error desconocido',
        };
      } finally {
        setIsImporting(false);
      }
    },
    [importFromExcel]
  );

  /**
   * Create a backup of the current tournament data
   *
   * Generates a timestamped Excel file for backup purposes.
   *
   * @example
   * ```tsx
   * createBackup();
   * // Downloads: torneo_backup_2024-01-15_10-30-00.xlsx
   * ```
   */
  const createBackup = useCallback((): void => {
    setIsExporting(true);

    try {
      contextCreateBackup();

      const now = new Date();
      setLastBackupDate(now);
      localStorage.setItem('torneo_last_backup', now.toISOString());
    } finally {
      setIsExporting(false);
    }
  }, [contextCreateBackup]);

  /**
   * Validate an Excel file before importing
   *
   * Checks if the file appears to be a valid Excel file.
   *
   * @param file - The file to validate
   * @returns Validation result with potential error message
   *
   * @example
   * ```tsx
   * const validation = validateExcelFile(file);
   * if (!validation.valid) {
   *   alert(validation.error);
   *   return;
   * }
   * await importarExcel(file);
   * ```
   */
  const validateExcelFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      // Check file extension
      const validExtensions = ['.xlsx', '.xls'];
      const fileName = file.name.toLowerCase();
      const hasValidExtension = validExtensions.some((ext) =>
        fileName.endsWith(ext)
      );

      if (!hasValidExtension) {
        return {
          valid: false,
          error: 'El archivo debe ser un archivo Excel (.xlsx o .xls)',
        };
      }

      // Check MIME type
      const validMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
      ];

      if (file.type && !validMimeTypes.includes(file.type)) {
        return {
          valid: false,
          error: 'El tipo de archivo no es válido',
        };
      }

      // Check file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        return {
          valid: false,
          error: 'El archivo es demasiado grande (máximo 10MB)',
        };
      }

      return { valid: true };
    },
    []
  );

  /**
   * Import with validation
   *
   * Validates the file before attempting import.
   *
   * @param file - The Excel file to import
   * @param overwrite - Whether to overwrite existing data
   * @returns Promise with import results
   */
  const importWithValidation = useCallback(
    async (file: File, overwrite = false): Promise<ImportResult> => {
      const validation = validateExcelFile(file);

      if (!validation.valid) {
        return {
          participantesImportados: 0,
          puntuacionesImportadas: 0,
          success: false,
          errorMessage: validation.error,
        };
      }

      return importarExcel(file, overwrite);
    },
    [validateExcelFile, importarExcel]
  );

  /**
   * Generate a suggested filename for export
   *
   * @param includeDate - Whether to include current date
   * @returns Suggested filename without extension
   */
  const getSuggestedFilename = useCallback(
    (includeDate = true): string => {
      const base = 'torneo_tiro';

      if (!includeDate) {
        return base;
      }

      const date = new Date().toISOString().slice(0, 10);
      return `${base}_${date}`;
    },
    []
  );

  /**
   * Combined loading state
   */
  const loading = useMemo(() => {
    return contextLoading || isExporting || isImporting;
  }, [contextLoading, isExporting, isImporting]);

  /**
   * Format date for display
   */
  const formatDate = useCallback((date: Date | null): string => {
    if (!date) return 'Nunca';

    return new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }, []);

  /**
   * Formatted date strings for display
   */
  const formattedDates = useMemo(
    () => ({
      lastExport: formatDate(lastExportDate),
      lastImport: formatDate(lastImportDate),
      lastBackup: formatDate(lastBackupDate),
    }),
    [formatDate, lastExportDate, lastImportDate, lastBackupDate]
  );

  /**
   * Clear operation history from localStorage
   */
  const clearHistory = useCallback((): void => {
    localStorage.removeItem('torneo_last_export');
    localStorage.removeItem('torneo_last_import');
    localStorage.removeItem('torneo_last_backup');
    setLastExportDate(null);
    setLastImportDate(null);
    setLastBackupDate(null);
  }, []);

  /**
   * Reset the tournament - clears all data
   *
   * @param createBackupFirst - Whether to create a backup before resetting (default: true)
   *
   * @example
   * ```tsx
   * // Reset with backup (recommended)
   * reiniciarTorneo();
   *
   * // Reset without backup
   * reiniciarTorneo(false);
   * ```
   */
  const reiniciarTorneo = useCallback(
    (createBackupFirst = true): void => {
      if (createBackupFirst) {
        createBackup();
      }

      contextClearAllData();
      clearHistory();
    },
    [createBackup, contextClearAllData, clearHistory]
  );

  return {
    // State
    loading,
    error: contextError,
    isExporting,
    isImporting,

    // Date tracking
    lastExportDate,
    lastImportDate,
    lastBackupDate,
    formattedDates,

    // Core operations
    exportarExcel,
    importarExcel,
    createBackup,

    // Validation and helpers
    validateExcelFile,
    importWithValidation,
    getSuggestedFilename,

    // Utility
    clearHistory,
    reiniciarTorneo,
  };
}

export default useExcel;
