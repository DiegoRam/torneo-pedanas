import React, { useState } from 'react';
import {
  Button,
  Tooltip,
  SkeletonCard,
  SkeletonTable,
  SkeletonText,
  useToast
} from './index';

/**
 * Demo component showcasing all new UI improvements
 * This file is for development/testing purposes only
 * Remove or comment out in production
 */
export const UIDemo: React.FC = () => {
  const { addToast } = useToast();
  const [showSkeleton, setShowSkeleton] = useState(false);

  const handleToastSuccess = () => {
    addToast('Operación completada exitosamente', 'success');
  };

  const handleToastError = () => {
    addToast('Error al procesar la solicitud', 'error', 7000);
  };

  const handleToastWarning = () => {
    addToast('Revisa los campos marcados en rojo', 'warning');
  };

  const handleToastInfo = () => {
    addToast('Los cambios se guardan automáticamente', 'info');
  };

  const toggleSkeleton = () => {
    setShowSkeleton(!showSkeleton);
    addToast(
      showSkeleton ? 'Mostrando contenido real' : 'Mostrando skeleton loaders',
      'info',
      2000
    );
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold mb-4">UI Components Demo</h1>

      {/* Toast Notifications Section */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Toast Notifications</h2>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleToastSuccess} variant="success">
            Success Toast
          </Button>
          <Button onClick={handleToastError} variant="danger">
            Error Toast
          </Button>
          <Button onClick={handleToastWarning} variant="secondary">
            Warning Toast
          </Button>
          <Button onClick={handleToastInfo} variant="primary">
            Info Toast
          </Button>
        </div>
      </section>

      {/* Tooltips Section */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Tooltips</h2>
        <div className="flex flex-wrap gap-4">
          <Tooltip content="Tooltip en la parte superior" position="top">
            <Button variant="secondary">Top</Button>
          </Tooltip>

          <Tooltip content="Tooltip en la parte inferior" position="bottom">
            <Button variant="secondary">Bottom</Button>
          </Tooltip>

          <Tooltip content="Tooltip a la izquierda" position="left">
            <Button variant="secondary">Left</Button>
          </Tooltip>

          <Tooltip content="Tooltip a la derecha" position="right">
            <Button variant="secondary">Right</Button>
          </Tooltip>

          <Tooltip
            content="Este tooltip aparece después de 1 segundo"
            position="top"
            delay={1000}
          >
            <Button variant="primary">Delay 1s</Button>
          </Tooltip>
        </div>
      </section>

      {/* Skeleton Loaders Section */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Skeleton Loaders</h2>
        <div className="mb-4">
          <Button onClick={toggleSkeleton}>
            {showSkeleton ? 'Ocultar Skeletons' : 'Mostrar Skeletons'}
          </Button>
        </div>

        {showSkeleton ? (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-3">Skeleton Cards</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">Skeleton Table</h3>
              <SkeletonTable rows={5} columns={4} />
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">Skeleton Text</h3>
              <SkeletonText lines={4} />
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-center py-8">
            Click el botón para ver los skeleton loaders
          </div>
        )}
      </section>

      {/* Hover Effects Section */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Hover Effects</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="hover-lift bg-blue-50 p-6 rounded-lg text-center">
            <h3 className="font-medium">Hover Lift</h3>
            <p className="text-sm text-gray-600 mt-2">
              Eleva y agrega sombra
            </p>
          </div>

          <div className="hover-scale bg-green-50 p-6 rounded-lg text-center">
            <h3 className="font-medium">Hover Scale</h3>
            <p className="text-sm text-gray-600 mt-2">
              Escala al 105%
            </p>
          </div>

          <div className="transition-smooth bg-purple-50 p-6 rounded-lg text-center hover:bg-purple-100">
            <h3 className="font-medium">Smooth Transition</h3>
            <p className="text-sm text-gray-600 mt-2">
              Transición suave
            </p>
          </div>
        </div>
      </section>

      {/* Animations Section */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Animations</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="animate-fadeIn bg-blue-100 p-6 rounded-lg text-center">
            <h3 className="font-medium">Fade In</h3>
          </div>

          <div className="animate-scaleIn bg-green-100 p-6 rounded-lg text-center">
            <h3 className="font-medium">Scale In</h3>
          </div>

          <div className="animate-slideIn bg-purple-100 p-6 rounded-lg text-center">
            <h3 className="font-medium">Slide In</h3>
          </div>
        </div>
      </section>

      {/* Button States with Tooltips */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Combined: Buttons + Tooltips</h2>
        <div className="flex flex-wrap gap-3">
          <Tooltip content="Guardar cambios" position="top">
            <Button variant="primary">Guardar</Button>
          </Tooltip>

          <Tooltip content="Cancelar operación" position="top">
            <Button variant="secondary">Cancelar</Button>
          </Tooltip>

          <Tooltip content="Eliminar elemento permanentemente" position="top">
            <Button variant="danger">Eliminar</Button>
          </Tooltip>

          <Tooltip content="Confirmar acción" position="top">
            <Button variant="success">Confirmar</Button>
          </Tooltip>

          <Tooltip content="Este botón está deshabilitado" position="top">
            <Button disabled>Deshabilitado</Button>
          </Tooltip>
        </div>
      </section>
    </div>
  );
};
