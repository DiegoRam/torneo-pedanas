/**
 * Podio Component - Tournament Podium Display
 *
 * Displays the top 3 winners for each category (Light and Heavy)
 * in a sports podium layout (2nd - 1st - 3rd arrangement).
 */

import React from 'react';
import { useClasificacion, useExcel } from '../../hooks';
import type { Categoria, PodioEntry } from '../../types';
import { PUNTUACION_CONFIG } from '../../types';
import { MedallaIcon } from './MedallaIcon';
import { Button } from '../ui/Button';

export interface PodioProps {
  /** Mostrar boton de exportar */
  showExportButton?: boolean;
}

/**
 * Single podium position display
 */
interface PosicionPodioProps {
  entry: PodioEntry | null;
  posicion: 1 | 2 | 3;
  isEmpty: boolean;
}

const PosicionPodio: React.FC<PosicionPodioProps> = ({ entry, posicion, isEmpty }) => {
  const medallaMap: Record<1 | 2 | 3, 'oro' | 'plata' | 'bronce'> = {
    1: 'oro',
    2: 'plata',
    3: 'bronce',
  };

  const podiumClassMap: Record<1 | 2 | 3, string> = {
    1: 'bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 text-amber-900 shadow-2xl shadow-yellow-500/50',
    2: 'bg-gradient-to-b from-gray-200 via-gray-300 to-gray-400 text-gray-900 shadow-xl shadow-gray-400/40',
    3: 'bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 text-amber-50 shadow-xl shadow-amber-600/40',
  };

  const heightMap: Record<1 | 2 | 3, string> = {
    1: 'h-36 md:h-44',
    2: 'h-28 md:h-36',
    3: 'h-24 md:h-32',
  };

  const posicionLabel = posicion === 1 ? '1er lugar' : posicion === 2 ? '2do lugar' : '3er lugar';

  return (
    <div
      role="listitem"
      aria-label={isEmpty ? `${posicionLabel} - Vacante` : `${posicionLabel} - ${entry?.nombre}`}
      className={`
        flex flex-col items-center justify-end
        w-full md:w-32 lg:w-36
        transition-all duration-300 ease-out
        hover:scale-105 hover:-translate-y-2
        ${posicion === 1 ? 'order-first md:order-2 md:scale-110' : ''}
        ${posicion === 2 ? 'order-2 md:order-1' : ''}
        ${posicion === 3 ? 'order-3' : ''}
      `}
    >
      {/* Content above podium */}
      <div className="flex flex-col items-center mb-3 animate-scaleIn">
        <div className={`${posicion === 1 ? 'scale-125' : ''} transition-transform duration-200`}>
          <MedallaIcon
            medalla={medallaMap[posicion]}
            size="lg"
            showPosition
          />
        </div>
        {isEmpty ? (
          <span className="mt-2 text-gray-400 italic text-sm">Vacante</span>
        ) : (
          <>
            <span className={`mt-2 ${posicion === 1 ? 'font-bold' : 'font-semibold'} text-gray-900 text-center text-sm md:text-base line-clamp-2 px-2`}>
              {entry?.nombre}
            </span>
            <div className="flex flex-col items-center text-xs md:text-sm text-gray-700 mt-1.5 bg-white/90 px-3 py-1.5 rounded-full shadow-sm">
              <span className="font-semibold text-gray-900">{entry?.puntuacionTotal} pts</span>
              <span className="text-blue-600 font-medium">{entry?.totalX}X</span>
            </div>
          </>
        )}
      </div>

      {/* Podium base */}
      <div
        className={`
          w-full ${heightMap[posicion]}
          ${podiumClassMap[posicion]}
          rounded-t-xl
          flex items-center justify-center
          text-3xl md:text-4xl font-bold
          transition-all duration-300
          hover:brightness-110
          relative overflow-hidden
        `}
      >
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />
        <span className="relative z-10">{posicion}</span>
      </div>
    </div>
  );
};

/**
 * Category section with podium
 */
interface CategoriaPodioProps {
  categoria: Categoria;
  podio: PodioEntry[];
}

const CategoriaPodio: React.FC<CategoriaPodioProps> = ({ categoria, podio }) => {
  const badgeClass = categoria === 'light' ? 'badge-light' : 'badge-heavy';
  const categoriaLabel = categoria === 'light' ? 'Light (.22 LR)' : 'Heavy (.380-.45 ACP)';

  // Get entries for each position, or null if not available
  const primero = podio.find(e => e.posicion === 1) ?? null;
  const segundo = podio.find(e => e.posicion === 2) ?? null;
  const tercero = podio.find(e => e.posicion === 3) ?? null;

  const hasAnyParticipant = podio.length > 0;

  return (
    <section
      aria-labelledby={`podio-${categoria}-title`}
      className="animate-scaleIn"
    >
      {/* Category header */}
      <div className="flex items-center justify-center mb-8">
        <span
          id={`podio-${categoria}-title`}
          className={`${badgeClass} text-base md:text-lg px-6 py-2.5 shadow-lg hover:shadow-xl transition-shadow duration-200`}
        >
          Categoria {categoriaLabel}
        </span>
      </div>

      {/* Podium or empty state */}
      {!hasAnyParticipant ? (
        <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-lg font-medium">No hay participantes en esta categoria</p>
          <p className="text-sm mt-2">Registra participantes para ver el podio</p>
        </div>
      ) : (
        <div
          role="list"
          aria-label={`Podio categoria ${categoria}`}
          className="
            flex flex-col md:flex-row
            items-end justify-center
            gap-6 md:gap-4
            px-4
            py-6
          "
        >
          {/* Mobile: 1st, 2nd, 3rd (vertical) */}
          {/* Desktop: 2nd, 1st, 3rd (horizontal) */}
          <PosicionPodio entry={segundo} posicion={2} isEmpty={!segundo} />
          <PosicionPodio entry={primero} posicion={1} isEmpty={!primero} />
          <PosicionPodio entry={tercero} posicion={3} isEmpty={!tercero} />
        </div>
      )}
    </section>
  );
};

/**
 * Main Podio component
 */
export const Podio: React.FC<PodioProps> = ({ showExportButton = false }) => {
  const { getPodio } = useClasificacion();
  const { exportarExcel } = useExcel();

  const podioLight = getPodio('light');
  const podioHeavy = getPodio('heavy');

  const handleExport = () => {
    exportarExcel();
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6">
      {/* Header with optional export button */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
          Podio del Torneo
        </h2>
        {showExportButton && (
          <Button
            variant="success"
            onClick={handleExport}
            className="flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Exportar Resultados
          </Button>
        )}
      </div>

      {/* Podium sections */}
      <div className="space-y-12">
        {/* Light category */}
        <CategoriaPodio categoria="light" podio={podioLight} />

        {/* Divider */}
        <hr className="border-gray-200" />

        {/* Heavy category */}
        <CategoriaPodio categoria="heavy" podio={podioHeavy} />
      </div>

      {/* Informational note */}
      <div className="mt-12 p-5 bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 rounded-xl border border-blue-200 text-center text-sm text-gray-700 shadow-sm">
        <p>
          <span className="font-semibold text-gray-900">Puntuacion maxima posible:</span>{' '}
          <span className="font-bold text-blue-700">{PUNTUACION_CONFIG.MAX_TOTAL} pts</span>{' '}
          <span className="text-gray-600">
            ({PUNTUACION_CONFIG.ETAPAS_OFICIALES_COUNT} etapas oficiales x {PUNTUACION_CONFIG.MAX_POR_ETAPA} pts)
          </span>
        </p>
      </div>
    </div>
  );
};
