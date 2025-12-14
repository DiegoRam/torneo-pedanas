/**
 * HomePage - Tournament Dashboard
 *
 * Main landing page displaying tournament statistics and quick access
 * navigation to other sections of the application.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useClasificacion } from '../hooks';

/**
 * Stat card component for displaying individual statistics
 */
interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  badges?: Array<{ label: string; value: number | string; colorClass: string }>;
  onClick?: () => void;
  clickable?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, badges, onClick, clickable }) => {
  const cardClasses = `bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 ${
    clickable ? 'cursor-pointer hover:border-gray-300 hover:-translate-y-0.5' : ''
  }`;

  return (
    <div className={cardClasses} onClick={onClick} role={clickable ? 'button' : undefined}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
          )}
          {badges && badges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {badges.map((badge) => (
                <span
                  key={badge.label}
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${badge.colorClass}`}
                >
                  {badge.label}: {badge.value}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex-shrink-0 p-3 bg-gray-50 rounded-lg">
          {icon}
        </div>
      </div>
    </div>
  );
};

/**
 * Quick access link component
 */
interface QuickLinkProps {
  to: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  colorClass: string;
}

const QuickLink: React.FC<QuickLinkProps> = ({
  to,
  title,
  description,
  icon,
  colorClass,
}) => {
  return (
    <Link
      to={to}
      className={`
        group block bg-white rounded-xl shadow-md border border-gray-200 p-6
        hover:shadow-lg hover:border-gray-300 transition-all duration-200
        hover:-translate-y-1
      `}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colorClass} transition-colors duration-200`}>
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-[var(--color-light-dark)]">
            {title}
          </h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
        <svg
          className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </Link>
  );
};

/**
 * HomePage Component
 *
 * Dashboard principal del torneo de tiro con estadisticas y accesos rapidos.
 */
export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { getEstadisticas } = useClasificacion();
  const stats = getEstadisticas();

  // Calculate progress percentage
  const progressPercentage = stats.puntuacionesEsperadas > 0
    ? Math.round((stats.totalPuntuaciones / stats.puntuacionesEsperadas) * 100)
    : 0;

  const handlePendientesClick = () => {
    if (stats.participantesConPendientes > 0) {
      navigate('/participantes-pendientes');
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard del Torneo</h1>
        <p className="mt-2 text-gray-600">
          Resumen general del torneo de tiro y accesos rapidos a las secciones principales.
        </p>
      </div>

      {/* Statistics Cards */}
      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Estadisticas del torneo
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Total Participants */}
          <StatCard
            title="Total de Participantes"
            value={stats.totalParticipantes}
            icon={
              <svg
                className="w-6 h-6 text-[var(--color-light)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            }
            badges={[
              {
                label: 'Light',
                value: stats.participantesLight,
                colorClass: 'bg-light text-white',
              },
              {
                label: 'Heavy',
                value: stats.participantesHeavy,
                colorClass: 'bg-heavy text-white',
              },
            ]}
          />

          {/* Progress Card - Clickable */}
          <StatCard
            title="Progreso de Carga"
            value={`${stats.totalPuntuaciones}/${stats.puntuacionesEsperadas}`}
            subtitle={
              stats.participantesConPendientes > 0
                ? `${stats.participantesConPendientes} participantes con pendientes - Click para ver`
                : 'Todas las puntuaciones registradas'
            }
            icon={
              <svg
                className={`w-6 h-6 ${progressPercentage === 100 ? 'text-green-600' : 'text-amber-500'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            }
            badges={[
              {
                label: 'Progreso',
                value: `${progressPercentage}%`,
                colorClass: progressPercentage === 100 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800',
              },
            ]}
            onClick={handlePendientesClick}
            clickable={stats.participantesConPendientes > 0}
          />

          {/* Completed Participants */}
          <StatCard
            title="Participantes Completos"
            value={stats.participantesCompletos}
            subtitle="Completaron las 4 etapas oficiales"
            icon={
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />
        </div>
      </section>

      {/* Quick Access Links */}
      <section aria-labelledby="quick-access-heading">
        <h2
          id="quick-access-heading"
          className="text-xl font-semibold text-gray-900 mb-4"
        >
          Accesos Rapidos
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickLink
            to="/participantes"
            title="Gestionar Participantes"
            description="Agregar, editar o eliminar participantes del torneo"
            colorClass="bg-blue-50 text-blue-600 group-hover:bg-blue-100"
            icon={
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            }
          />

          <QuickLink
            to="/puntuaciones"
            title="Cargar Puntuaciones"
            description="Registrar puntuaciones por etapa de cada participante"
            colorClass="bg-amber-50 text-amber-600 group-hover:bg-amber-100"
            icon={
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            }
          />

          <QuickLink
            to="/clasificacion"
            title="Ver Clasificacion"
            description="Consultar tabla de posiciones y podio por categoria"
            colorClass="bg-green-50 text-green-600 group-hover:bg-green-100"
            icon={
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
          />
        </div>
      </section>
    </div>
  );
};
