/**
 * ParticipantesPendientesPage - Participants with Pending Scores
 *
 * Displays a list of participants who have not completed all 5 stages
 * (prueba + 4 official stages). Shows which stages are missing for each.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTorneo } from '../context/TorneoContext';
import { ETAPAS_ORDEN, ETAPAS_INFO, CATEGORIAS_INFO, type Etapa } from '../types';

/**
 * Info about a participant with pending scores
 */
interface ParticipantePendiente {
  id: string;
  nombre: string;
  dni: string;
  categoria: 'light' | 'heavy';
  etapasCompletadas: Etapa[];
  etapasPendientes: Etapa[];
}

export const ParticipantesPendientesPage: React.FC = () => {
  const navigate = useNavigate();
  const { participantes, puntuaciones } = useTorneo();

  // Calculate participants with pending scores
  const participantesPendientes: ParticipantePendiente[] = React.useMemo(() => {
    return participantes
      .map((p) => {
        const puntuacionesParticipante = puntuaciones.filter(
          (punt) => punt.participanteId === p.id
        );
        const etapasCompletadas = puntuacionesParticipante.map((punt) => punt.etapa);
        const etapasPendientes = ETAPAS_ORDEN.filter(
          (etapa) => !etapasCompletadas.includes(etapa)
        );

        return {
          id: p.id,
          nombre: p.nombre,
          dni: p.dni,
          categoria: p.categoria,
          etapasCompletadas,
          etapasPendientes,
        };
      })
      .filter((p) => p.etapasPendientes.length > 0)
      .sort((a, b) => {
        // Sort by number of pending stages (most pending first)
        if (b.etapasPendientes.length !== a.etapasPendientes.length) {
          return b.etapasPendientes.length - a.etapasPendientes.length;
        }
        // Then by name
        return a.nombre.localeCompare(b.nombre);
      });
  }, [participantes, puntuaciones]);

  const handleCargarPuntuacion = (participanteId: string) => {
    navigate(`/puntuaciones?participante=${participanteId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Volver al dashboard"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Participantes con Puntuaciones Pendientes
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {participantesPendientes.length} participante
                {participantesPendientes.length !== 1 ? 's' : ''} con etapas sin registrar
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {participantesPendientes.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
          <svg
            className="w-12 h-12 mx-auto text-green-500 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-green-800">
            Todas las puntuaciones estan registradas
          </h3>
          <p className="text-green-600 mt-1">
            No hay participantes con etapas pendientes.
          </p>
          <Link
            to="/"
            className="inline-flex items-center mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Volver al Dashboard
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Participante
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Categoria
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Progreso
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Etapas Pendientes
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Accion
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {participantesPendientes.map((participante) => (
                  <tr
                    key={participante.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {participante.nombre}
                        </div>
                        <div className="text-sm text-gray-500">
                          DNI: {participante.dni}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${CATEGORIAS_INFO[participante.categoria].colorClass}`}
                      >
                        {CATEGORIAS_INFO[participante.categoria].nombre}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 w-24">
                          <div
                            className="bg-amber-500 h-2 rounded-full transition-all"
                            style={{
                              width: `${(participante.etapasCompletadas.length / 5) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">
                          {participante.etapasCompletadas.length}/5
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {participante.etapasPendientes.map((etapa) => (
                          <span
                            key={etapa}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800"
                          >
                            {ETAPAS_INFO[etapa].nombre}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => handleCargarPuntuacion(participante.id)}
                        className="inline-flex items-center px-3 py-1.5 bg-[var(--color-light)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-light-dark)] transition-colors"
                      >
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        Cargar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary */}
      {participantesPendientes.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h4 className="text-sm font-medium text-amber-800">
                Resumen de pendientes
              </h4>
              <p className="text-sm text-amber-700 mt-1">
                Total de puntuaciones pendientes:{' '}
                <strong>
                  {participantesPendientes.reduce(
                    (acc, p) => acc + p.etapasPendientes.length,
                    0
                  )}
                </strong>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
