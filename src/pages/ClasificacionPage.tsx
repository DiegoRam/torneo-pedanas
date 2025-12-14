/**
 * ClasificacionPage - Tournament Classification Page
 *
 * Page with tabs to view tournament rankings and podium.
 * Allows switching between table view and podium view.
 */

import React, { useState, useCallback } from 'react';
import { TablaClasificacion } from '../components/clasificacion/TablaClasificacion';
import { Podio } from '../components/clasificacion/Podio';

/**
 * View type for the classification page
 */
type VistaActiva = 'tabla' | 'podio';

/**
 * Tab configuration
 */
interface TabConfig {
  id: VistaActiva;
  label: string;
  icon: React.ReactNode;
}

/**
 * Tabs configuration for view switching
 */
const TABS: TabConfig[] = [
  {
    id: 'tabla',
    label: 'Tabla de Posiciones',
    icon: (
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
          d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    id: 'podio',
    label: 'Podio',
    icon: (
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
          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
        />
      </svg>
    ),
  },
];

/**
 * ClasificacionPage Component
 *
 * Pagina con tabs para ver la clasificacion del torneo.
 */
export const ClasificacionPage: React.FC = () => {
  // State for active tab/view
  const [vistaActiva, setVistaActiva] = useState<VistaActiva>('tabla');

  /**
   * Handle tab change
   */
  const handleTabChange = useCallback((vista: VistaActiva) => {
    setVistaActiva(vista);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Clasificacion del Torneo
        </h1>
        <p className="mt-2 text-gray-600">
          Consulta la tabla de posiciones y el podio de ganadores por categoria.
          La puntuacion se calcula sumando las 4 etapas oficiales (la etapa de Prueba no suma).
        </p>
      </div>

      {/* View Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-2" aria-label="Vistas de clasificacion">
          {TABS.map((tab) => {
            const isActive = vistaActiva === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  flex items-center gap-2 px-5 py-3 text-sm font-medium
                  rounded-t-lg transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-light)]
                  ${
                    isActive
                      ? 'bg-[var(--color-light)] text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content based on active view */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
        {vistaActiva === 'tabla' ? (
          <TablaClasificacion />
        ) : (
          <Podio showExportButton />
        )}
      </div>
    </div>
  );
};
