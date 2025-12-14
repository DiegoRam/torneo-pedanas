/**
 * TablaClasificacion Component
 *
 * Displays the tournament classification/rankings table with category tabs.
 * Shows participant scores across all stages, total points, and X count.
 */

import { useState, useId } from 'react';
import { useClasificacion } from '../../hooks';
import { Table, TableRow, TableCell } from '../ui/Table';
import { MedallaIcon } from './MedallaIcon';
import {
  formatPuntuacionPrueba,
  formatPuntuacionEtapa,
} from '../../utils/calculations';
import type { Categoria, Clasificacion } from '../../types';
import { CATEGORIAS_INFO } from '../../types';

// =============================================================================
// TYPES
// =============================================================================

export interface TablaClasificacionProps {
  /** Categoria inicial a mostrar */
  categoriaInicial?: Categoria;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const TABLE_HEADERS = ['Pos', 'Nombre', 'Prueba', 'E1', 'E2', 'E3', 'E4', 'Total', 'X'];

const CATEGORY_TAB_CONFIG: Record<Categoria, { label: string; activeClass: string }> = {
  light: {
    label: 'Light (.22 LR)',
    activeClass: 'bg-light text-white',
  },
  heavy: {
    label: 'Heavy (.380-.45 ACP)',
    activeClass: 'bg-heavy text-white',
  },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get background color class for podium positions
 */
function getPodiumRowClass(posicion: number): string {
  switch (posicion) {
    case 1:
      return 'bg-gradient-to-r from-yellow-50 via-yellow-100/50 to-yellow-50 border-l-4 border-l-[var(--color-gold)]'; // Gold - subtle gradient
    case 2:
      return 'bg-gradient-to-r from-gray-50 via-gray-100/50 to-gray-50 border-l-4 border-l-[var(--color-silver)]'; // Silver - subtle gradient
    case 3:
      return 'bg-gradient-to-r from-amber-50 via-amber-100/50 to-amber-50 border-l-4 border-l-[var(--color-bronze)]'; // Bronze - subtle gradient
    default:
      return '';
  }
}

/**
 * Get medal type from position
 */
function getMedalType(posicion: number): 'oro' | 'plata' | 'bronce' | null {
  switch (posicion) {
    case 1:
      return 'oro';
    case 2:
      return 'plata';
    case 3:
      return 'bronce';
    default:
      return null;
  }
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface CategoryTabsProps {
  categoriaActual: Categoria;
  onCategoriaChange: (categoria: Categoria) => void;
  tablistId: string;
  tabpanelId: string;
}

function CategoryTabs({
  categoriaActual,
  onCategoriaChange,
  tablistId,
  tabpanelId,
}: CategoryTabsProps) {
  const categories: Categoria[] = ['light', 'heavy'];

  return (
    <div
      role="tablist"
      aria-label="Categorias de clasificacion"
      className="flex border-b-2 border-gray-200 mb-6"
      id={tablistId}
    >
      {categories.map((categoria) => {
        const isActive = categoria === categoriaActual;
        const config = CATEGORY_TAB_CONFIG[categoria];
        const tabId = `tab-${categoria}`;

        return (
          <button
            key={categoria}
            id={tabId}
            role="tab"
            aria-selected={isActive}
            aria-controls={tabpanelId}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onCategoriaChange(categoria)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const nextCategoria = categoria === 'light' ? 'heavy' : 'light';
                onCategoriaChange(nextCategoria);
              }
            }}
            className={`
              px-6 py-3 text-sm font-semibold transition-all duration-300 ease-out
              focus:outline-none focus:ring-2 focus:ring-offset-2
              rounded-t-lg
              ${
                isActive
                  ? `${config.activeClass} border-b-4 border-current shadow-md transform translate-y-0.5 focus:ring-current`
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 border-b-4 border-transparent focus:ring-gray-400'
              }
            `}
          >
            {config.label}
          </button>
        );
      })}
    </div>
  );
}

interface PositionCellProps {
  posicion: number;
}

function PositionCell({ posicion }: PositionCellProps) {
  const medalType = getMedalType(posicion);

  if (medalType) {
    return (
      <TableCell align="center">
        <MedallaIcon medalla={medalType} size="sm" showPosition />
      </TableCell>
    );
  }

  return (
    <TableCell align="center">
      <span className="text-gray-700 font-medium">{posicion}</span>
    </TableCell>
  );
}

interface ClasificacionRowProps {
  clasificacion: Clasificacion;
}

function ClasificacionRow({ clasificacion }: ClasificacionRowProps) {
  const {
    posicion,
    nombre,
    puntuacionesPorEtapa,
    puntuacionTotal,
    totalX,
  } = clasificacion;

  const podiumClass = getPodiumRowClass(posicion);
  const isPodium = posicion <= 3;

  return (
    <TableRow className={`${podiumClass} ${isPodium ? 'font-medium' : ''}`}>
      <PositionCell posicion={posicion} />
      <TableCell>
        <span className={`${isPodium ? 'font-semibold' : 'font-medium'} text-gray-900`}>
          {nombre}
        </span>
      </TableCell>
      {/* Prueba column - styled differently */}
      <TableCell align="center">
        <span className="text-gray-400 italic text-xs bg-gray-50 px-2 py-1 rounded">
          {formatPuntuacionPrueba(puntuacionesPorEtapa.prueba)}
        </span>
      </TableCell>
      {/* E1-E4 columns */}
      <TableCell align="center">
        <span className="text-gray-700">{formatPuntuacionEtapa(puntuacionesPorEtapa.etapa1)}</span>
      </TableCell>
      <TableCell align="center">
        <span className="text-gray-700">{formatPuntuacionEtapa(puntuacionesPorEtapa.etapa2)}</span>
      </TableCell>
      <TableCell align="center">
        <span className="text-gray-700">{formatPuntuacionEtapa(puntuacionesPorEtapa.etapa3)}</span>
      </TableCell>
      <TableCell align="center">
        <span className="text-gray-700">{formatPuntuacionEtapa(puntuacionesPorEtapa.etapa4)}</span>
      </TableCell>
      {/* Total column - bold */}
      <TableCell align="center">
        <span className="font-bold text-lg text-gray-900 bg-gray-50 px-2 py-1 rounded">
          {puntuacionTotal}
        </span>
      </TableCell>
      {/* X column */}
      <TableCell align="center">
        <span className="font-medium text-gray-700 bg-blue-50 px-2 py-1 rounded text-xs">
          {totalX}X
        </span>
      </TableCell>
    </TableRow>
  );
}

interface EmptyStateProps {
  categoria: Categoria;
}

function EmptyState({ categoria }: EmptyStateProps) {
  const categoriaInfo = CATEGORIAS_INFO[categoria];

  return (
    <div className="text-center py-12 text-gray-500">
      <svg
        className="mx-auto h-12 w-12 text-gray-400 mb-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <p className="text-lg">
        No hay participantes registrados en la categoria {categoriaInfo.nombre}
      </p>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function TablaClasificacion({
  categoriaInicial = 'light',
}: TablaClasificacionProps) {
  const [categoriaActual, setCategoriaActual] = useState<Categoria>(categoriaInicial);
  const { getClasificacion } = useClasificacion();
  const uniqueId = useId();

  const clasificacion = getClasificacion(categoriaActual);
  const tablistId = `tablist-${uniqueId.replace(/:/g, '')}`;
  const tabpanelId = `tabpanel-${uniqueId.replace(/:/g, '')}`;

  const categoriaInfo = CATEGORIAS_INFO[categoriaActual];
  const tableAriaLabel = `Clasificacion de la categoria ${categoriaInfo.nombre}`;

  return (
    <div className="w-full">
      {/* Category Tabs */}
      <CategoryTabs
        categoriaActual={categoriaActual}
        onCategoriaChange={setCategoriaActual}
        tablistId={tablistId}
        tabpanelId={tabpanelId}
      />

      {/* Table Panel */}
      <div
        id={tabpanelId}
        role="tabpanel"
        aria-labelledby={`tab-${categoriaActual}`}
        tabIndex={0}
      >
        {clasificacion.length === 0 ? (
          <EmptyState categoria={categoriaActual} />
        ) : (
          <>
            <Table headers={TABLE_HEADERS} className="mb-4">
              <caption className="sr-only">{tableAriaLabel}</caption>
              {clasificacion.map((entry) => (
                <ClasificacionRow key={entry.participanteId} clasificacion={entry} />
              ))}
            </Table>

            {/* Footer note */}
            <p className="text-sm text-gray-600 italic mt-4 px-4 py-2 bg-blue-50 rounded-lg border-l-4 border-blue-400">
              <span className="font-semibold not-italic">Nota:</span> La columna Prueba es solo referencia y no suma al Total
            </p>
          </>
        )}
      </div>
    </div>
  );
}
