import React from 'react';

export interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded ${className}`.trim()}
      aria-busy="true"
      aria-live="polite"
      aria-label="Cargando..."
    />
  );
};

export interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({ lines = 3, className = '' }) => {
  return (
    <div className={`space-y-2 ${className}`.trim()} aria-busy="true" aria-live="polite">
      {Array.from({ length: lines }).map((_, index) => {
        // Vary the width of the last line for a more natural look
        const isLastLine = index === lines - 1;
        const widthClass = isLastLine ? 'w-3/4' : 'w-full';

        return (
          <Skeleton
            key={index}
            className={`h-4 ${widthClass}`}
          />
        );
      })}
    </div>
  );
};

export interface SkeletonCardProps {
  className?: string;
  withImage?: boolean;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  className = '',
  withImage = false
}) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-md p-4 ${className}`.trim()}
      aria-busy="true"
      aria-live="polite"
      aria-label="Cargando participante..."
    >
      {withImage && (
        <Skeleton className="w-full h-32 mb-4" />
      )}

      {/* Title */}
      <Skeleton className="h-6 w-2/3 mb-3" />

      {/* Subtitle */}
      <Skeleton className="h-4 w-1/2 mb-4" />

      {/* Content lines */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-4/5" />
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  );
};

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  className = ''
}) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`.trim()}
      aria-busy="true"
      aria-live="polite"
      aria-label="Cargando tabla..."
    >
      {/* Table Header */}
      <div className="table-header">
        <div className="flex gap-4 px-4 py-3">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={`header-${colIndex}`}
              className={`h-5 ${colIndex === 0 ? 'w-1/4' : 'flex-1'}`}
            />
          ))}
        </div>
      </div>

      {/* Table Rows */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={`row-${rowIndex}`} className="flex gap-4 px-4 py-4">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <Skeleton
                key={`cell-${rowIndex}-${colIndex}`}
                className={`h-4 ${colIndex === 0 ? 'w-1/4' : 'flex-1'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export interface SkeletonListProps {
  items?: number;
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  items = 3,
  className = ''
}) => {
  return (
    <div className={`space-y-3 ${className}`.trim()} aria-busy="true" aria-live="polite">
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm">
          {/* Avatar/Icon */}
          <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />

          {/* Content */}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>

          {/* Action */}
          <Skeleton className="w-8 h-8 rounded flex-shrink-0" />
        </div>
      ))}
    </div>
  );
};

export interface SkeletonButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SkeletonButton: React.FC<SkeletonButtonProps> = ({
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'h-8 w-16',
    md: 'h-10 w-24',
    lg: 'h-12 w-32',
  };

  return (
    <Skeleton className={`${sizeClasses[size]} rounded-lg ${className}`.trim()} />
  );
};
