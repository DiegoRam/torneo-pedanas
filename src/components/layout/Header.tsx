/**
 * Header Component
 *
 * Main application header with title and action buttons.
 * Provides export to Excel, backup, and reset functionality.
 */

import React, { useState, useRef } from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useExcel } from '../../hooks';

export interface HeaderProps {
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({ className = '' }) => {
  const { exportarExcel, createBackup, reiniciarTorneo, importWithValidation, loading } = useExcel();
  const [showResetModal, setShowResetModal] = useState(false);
  const [createBackupOnReset, setCreateBackupOnReset] = useState(true);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [restoreResult, setRestoreResult] = useState<{ success: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    exportarExcel();
  };

  const handleBackup = () => {
    createBackup();
  };

  const handleResetClick = () => {
    setShowResetModal(true);
  };

  const handleConfirmReset = () => {
    reiniciarTorneo(createBackupOnReset);
    setShowResetModal(false);
    setCreateBackupOnReset(true);
  };

  const handleCancelReset = () => {
    setShowResetModal(false);
    setCreateBackupOnReset(true);
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setRestoreResult(null);
      setShowRestoreModal(true);
    }
    // Reset the input so the same file can be selected again
    event.target.value = '';
  };

  const handleConfirmRestore = async () => {
    if (!selectedFile) return;

    const result = await importWithValidation(selectedFile, true);

    if (result.success) {
      setRestoreResult({
        success: true,
        message: `Restauración exitosa: ${result.participantesImportados} participantes y ${result.puntuacionesImportadas} puntuaciones importadas.`,
      });
    } else {
      setRestoreResult({
        success: false,
        message: result.errorMessage || 'Error desconocido al restaurar',
      });
    }
  };

  const handleCloseRestoreModal = () => {
    setShowRestoreModal(false);
    setSelectedFile(null);
    setRestoreResult(null);
  };

  return (
    <header
      className={`bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg ${className}`}
    >
      <div className="container mx-auto px-4 py-4 md:py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Title Section */}
          <div className="flex items-center gap-3">
            <img
              src="/sit.png"
              alt="SIT - Sistema Integral de Tiro"
              className="h-12 md:h-14 w-auto"
            />
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-tight">
              TORNEO DE TIRO CON PEDANAS
            </h1>
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-3">
            {/* Export Button */}
            <Button
              variant="primary"
              onClick={handleExport}
              className="flex items-center gap-2 whitespace-nowrap"
              aria-label="Exportar a Excel"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">Exportar Excel</span>
              <span className="sm:hidden">Exportar</span>
            </Button>

            {/* Backup Button */}
            <Button
              variant="secondary"
              onClick={handleBackup}
              className="flex items-center gap-2 whitespace-nowrap"
              aria-label="Crear backup"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
              </svg>
              <span className="hidden sm:inline">Crear Backup</span>
              <span className="sm:hidden">Backup</span>
            </Button>

            {/* Restore Button */}
            <Button
              variant="secondary"
              onClick={handleRestoreClick}
              className="flex items-center gap-2 whitespace-nowrap"
              aria-label="Restaurar desde backup"
              disabled={loading}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">Restaurar</span>
              <span className="sm:hidden">Restaurar</span>
            </Button>

            {/* Hidden file input for restore */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              aria-hidden="true"
            />

            {/* Reset Button */}
            <Button
              variant="danger"
              onClick={handleResetClick}
              className="flex items-center gap-2 whitespace-nowrap"
              aria-label="Reiniciar torneo"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">Reiniciar</span>
              <span className="sm:hidden">Reset</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={showResetModal}
        onClose={handleCancelReset}
        title="Reiniciar Torneo"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
            <svg
              className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-red-800">
                ¿Estás seguro de reiniciar el torneo?
              </h3>
              <p className="mt-1 text-sm text-red-700">
                Esta acción eliminará <strong>todos los participantes</strong> y{' '}
                <strong>todas las puntuaciones</strong> del torneo actual.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={createBackupOnReset}
              onChange={(e) => setCreateBackupOnReset(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-700">
                Crear backup antes de reiniciar
              </span>
              <p className="text-xs text-gray-500">
                Se descargará un archivo Excel con los datos actuales
              </p>
            </div>
          </label>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={handleCancelReset}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleConfirmReset}>
              Sí, reiniciar torneo
            </Button>
          </div>
        </div>
      </Modal>

      {/* Restore Confirmation Modal */}
      <Modal
        isOpen={showRestoreModal}
        onClose={handleCloseRestoreModal}
        title="Restaurar desde Backup"
        size="md"
      >
        <div className="space-y-4">
          {!restoreResult ? (
            <>
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <svg
                  className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <h3 className="text-sm font-medium text-blue-800">
                    ¿Restaurar desde backup?
                  </h3>
                  <p className="mt-1 text-sm text-blue-700">
                    Esta acción <strong>reemplazará todos los datos actuales</strong> con
                    los del archivo seleccionado.
                  </p>
                </div>
              </div>

              {selectedFile && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Archivo:</span> {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Tamaño: {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="secondary" onClick={handleCloseRestoreModal}>
                  Cancelar
                </Button>
                <Button
                  variant="primary"
                  onClick={handleConfirmRestore}
                  disabled={loading}
                >
                  {loading ? 'Restaurando...' : 'Sí, restaurar'}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div
                className={`flex items-start gap-3 p-4 rounded-lg border ${
                  restoreResult.success
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <svg
                  className={`h-6 w-6 flex-shrink-0 mt-0.5 ${
                    restoreResult.success ? 'text-green-600' : 'text-red-600'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  {restoreResult.success ? (
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  ) : (
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  )}
                </svg>
                <div>
                  <h3
                    className={`text-sm font-medium ${
                      restoreResult.success ? 'text-green-800' : 'text-red-800'
                    }`}
                  >
                    {restoreResult.success ? 'Restauración completada' : 'Error en restauración'}
                  </h3>
                  <p
                    className={`mt-1 text-sm ${
                      restoreResult.success ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {restoreResult.message}
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button variant="primary" onClick={handleCloseRestoreModal}>
                  Cerrar
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </header>
  );
};
