import React from 'react';
import type { Participante } from '../../types';
import { CATEGORIAS_INFO } from '../../types';
import { Button } from '../ui/Button';

interface ParticipanteCardProps {
  participante: Participante;
  onEdit: (participante: Participante) => void;
  onDelete: (participante: Participante) => void;
}

export const ParticipanteCard: React.FC<ParticipanteCardProps> = ({
  participante,
  onEdit,
  onDelete,
}) => {
  const categoriaInfo = CATEGORIAS_INFO[participante.categoria];
  const badgeClass = participante.categoria === 'light' ? 'badge-light' : 'badge-heavy';

  return (
    <article
      className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 p-6 border border-gray-100 animate-fadeIn"
    >
      {/* Header section with name and category */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {participante.nombre}
          </h3>
          <p className="text-sm text-gray-600">
            DNI: <span className="font-medium">{participante.dni}</span>
          </p>
        </div>
        <span className={`${badgeClass} shrink-0 ml-3`}>
          {categoriaInfo.nombre}
        </span>
      </div>

      {/* Additional info section */}
      {participante.club && (
        <div className="mb-4 pb-4 border-b border-gray-100">
          <p className="text-sm text-gray-600">
            <span className="font-medium text-gray-700">Club:</span>{' '}
            {participante.club}
          </p>
        </div>
      )}

      {/* Optional contact info */}
      {(participante.telefono || participante.email) && (
        <div className="mb-4 pb-4 border-b border-gray-100 space-y-1">
          {participante.telefono && (
            <p className="text-sm text-gray-600">
              <span className="font-medium text-gray-700">Tel:</span>{' '}
              {participante.telefono}
            </p>
          )}
          {participante.email && (
            <p className="text-sm text-gray-600 break-all">
              <span className="font-medium text-gray-700">Email:</span>{' '}
              {participante.email}
            </p>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 mt-4">
        <Button
          variant="secondary"
          onClick={() => onEdit(participante)}
          className="flex-1"
          aria-label={`Editar ${participante.nombre}`}
        >
          Editar
        </Button>
        <Button
          variant="danger"
          onClick={() => onDelete(participante)}
          className="flex-1"
          aria-label={`Eliminar ${participante.nombre}`}
        >
          Eliminar
        </Button>
      </div>
    </article>
  );
};
