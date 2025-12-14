/**
 * ParticipantesPage - Participant Management Page
 *
 * Wrapper page for the participants list and management functionality.
 * Renders the ParticipantesList component which includes all CRUD modals.
 */

import React from 'react';
import { ParticipantesList } from '../components/participantes';

/**
 * ParticipantesPage Component
 *
 * Pagina wrapper para la gestion de participantes del torneo.
 */
export const ParticipantesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Gestion de Participantes
        </h1>
        <p className="mt-2 text-gray-600">
          Administra los participantes del torneo. Puedes agregar nuevos participantes,
          editar su informacion o eliminarlos si es necesario.
        </p>
      </div>

      {/* Participants List Component */}
      <ParticipantesList />
    </div>
  );
};
