import React, { useMemo } from 'react';
import { Button } from '../ui/Button';
import { useParticipantes } from '../../hooks';
import type { Puntuacion } from '../../types';
import { ETAPAS_INFO, CATEGORIAS_INFO, PUNTUACION_CONFIG } from '../../types';

/**
 * Props interface for PuntuacionDetalle component
 */
export interface PuntuacionDetalleProps {
  /** The score to display */
  puntuacion: Puntuacion;
  /** Callback to close the detail view */
  onClose?: () => void;
}

/**
 * Formats an ISO date string to a localized display format
 */
const formatFecha = (fechaISO: string): string => {
  try {
    const date = new Date(fechaISO);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return fechaISO;
  }
};

/**
 * PuntuacionDetalle Component
 *
 * Displays detailed information about a tournament score including:
 * - Participant information
 * - Stage details
 * - Visual breakdown of individual shots
 * - Summary with subtotal, X count, and date
 */
export const PuntuacionDetalle: React.FC<PuntuacionDetalleProps> = ({
  puntuacion,
  onClose,
}) => {
  // Get participant data from context
  const { getParticipanteById } = useParticipantes();

  // Get the participant associated with this score
  const participante = useMemo(
    () => getParticipanteById(puntuacion.participanteId),
    [getParticipanteById, puntuacion.participanteId]
  );

  // Get stage information
  const etapaInfo = ETAPAS_INFO[puntuacion.etapa];

  // Get category information
  const categoriaInfo = participante && participante.categoria
    ? CATEGORIAS_INFO[participante.categoria]
    : null;

  return (
    <div className="space-y-6">
      {/* Participant Information */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Participante
        </h3>
        {participante ? (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">
                {participante.nombre}
              </span>
              {categoriaInfo && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${categoriaInfo.colorClass}`}
                >
                  {categoriaInfo.nombre}
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium">DNI:</span> {participante.dni}
            </div>
            {participante.club && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">Club:</span> {participante.club}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-red-50 rounded-lg p-4 text-red-700 text-sm">
            Participante no encontrado
          </div>
        )}
      </section>

      {/* Stage Information */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Etapa
        </h3>
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">
              {etapaInfo.nombre}
            </span>
            {etapaInfo.puntua ? (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Cuenta para clasificacion
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                No puntua
              </span>
            )}
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-medium">Distancia:</span> {etapaInfo.distancia} metros
          </div>
        </div>
      </section>

      {/* Shots Breakdown */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Desglose de Disparos
        </h3>
        <div className="grid grid-cols-5 gap-3">
          {puntuacion.disparos.map((disparo, index) => {
            const isPerfect = disparo === PUNTUACION_CONFIG.PUNTOS_MAX;
            return (
              <div
                key={index}
                className={`
                  relative flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all
                  ${isPerfect
                    ? 'bg-amber-50 border-amber-400 shadow-md'
                    : 'bg-white border-gray-200'
                  }
                `}
              >
                {/* Shot label */}
                <span className="absolute top-1 left-2 text-xs font-medium text-gray-400">
                  D{index + 1}
                </span>
                {/* Shot value */}
                <span
                  className={`
                    text-2xl font-bold
                    ${isPerfect ? 'text-amber-600' : 'text-gray-900'}
                  `}
                >
                  {disparo}
                </span>
                {/* Perfect indicator */}
                {isPerfect && (
                  <span className="text-xs font-medium text-amber-600 mt-1">
                    10
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Summary */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Resumen
        </h3>
        <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
          {/* Subtotal */}
          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">Subtotal</div>
            <div className="text-3xl font-bold text-gray-900">
              {puntuacion.subtotal}
            </div>
            <div className="text-xs text-gray-500">
              / {PUNTUACION_CONFIG.MAX_POR_ETAPA} puntos
            </div>
          </div>

          {/* X Count */}
          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">Cantidad X</div>
            <div className="text-3xl font-bold text-amber-600">
              {puntuacion.cantidadX}
            </div>
            <div className="text-xs text-gray-500">centros</div>
          </div>

          {/* Date */}
          <div className="text-center col-span-2 md:col-span-1">
            <div className="text-sm text-gray-500 mb-1">Fecha de Carga</div>
            <div className="text-sm font-medium text-gray-700">
              {formatFecha(puntuacion.fechaCarga)}
            </div>
          </div>
        </div>
      </section>

      {/* Close Button */}
      {onClose && (
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      )}
    </div>
  );
};
