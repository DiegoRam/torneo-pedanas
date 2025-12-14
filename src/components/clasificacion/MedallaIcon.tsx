import React, { useId } from 'react';

export interface MedallaIconProps {
  /** Tipo de medalla */
  medalla: 'oro' | 'plata' | 'bronce';
  /** Tamano del icono */
  size?: 'sm' | 'md' | 'lg';
  /** Clase adicional */
  className?: string;
  /** Mostrar numero de posicion dentro */
  showPosition?: boolean;
}

const medalConfig = {
  oro: {
    position: 1,
    label: 'Medalla de oro - 1er lugar',
    gradientId: 'goldGradient',
    colorLight: '#fde047', // yellow-300
    colorMain: '#fbbf24',  // --color-gold
    colorDark: '#d97706',  // amber-600
    textColor: '#78350f',  // amber-900
  },
  plata: {
    position: 2,
    label: 'Medalla de plata - 2do lugar',
    gradientId: 'silverGradient',
    colorLight: '#e5e7eb', // gray-200
    colorMain: '#9ca3af',  // --color-silver
    colorDark: '#6b7280',  // gray-500
    textColor: '#1f2937',  // gray-800
  },
  bronce: {
    position: 3,
    label: 'Medalla de bronce - 3er lugar',
    gradientId: 'bronzeGradient',
    colorLight: '#fbbf24', // amber-400
    colorMain: '#d97706',  // --color-bronze
    colorDark: '#92400e',  // amber-800
    textColor: '#fffbeb',  // amber-50
  },
};

const sizeConfig = {
  sm: {
    width: 24,
    height: 24,
    fontSize: 10,
    fontWeight: 600,
  },
  md: {
    width: 32,
    height: 32,
    fontSize: 13,
    fontWeight: 600,
  },
  lg: {
    width: 48,
    height: 48,
    fontSize: 18,
    fontWeight: 700,
  },
};

export const MedallaIcon: React.FC<MedallaIconProps> = ({
  medalla,
  size = 'md',
  className = '',
  showPosition = false,
}) => {
  const config = medalConfig[medalla];
  const sizeValues = sizeConfig[size];
  const reactId = useId();
  const uniqueId = `${config.gradientId}-${size}-${reactId.replace(/:/g, '')}`;

  return (
    <svg
      width={sizeValues.width}
      height={sizeValues.height}
      viewBox="0 0 48 48"
      role="img"
      aria-label={config.label}
      className={`inline-block drop-shadow-lg transition-transform duration-200 ${className}`}
    >
      <defs>
        {/* Main medal gradient */}
        <linearGradient id={uniqueId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={config.colorLight} />
          <stop offset="50%" stopColor={config.colorMain} />
          <stop offset="100%" stopColor={config.colorDark} />
        </linearGradient>
        {/* Highlight gradient for shine effect */}
        <linearGradient id={`${uniqueId}-shine`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.5" />
          <stop offset="50%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        {/* Inner shadow for depth */}
        <radialGradient id={`${uniqueId}-inner`} cx="50%" cy="30%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="0.3" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer circle - medal body */}
      <circle
        cx="24"
        cy="24"
        r="22"
        fill={`url(#${uniqueId})`}
        stroke={config.colorDark}
        strokeWidth="1.5"
      />

      {/* Inner border ring */}
      <circle
        cx="24"
        cy="24"
        r="18"
        fill="none"
        stroke={config.colorDark}
        strokeWidth="0.75"
        opacity="0.4"
      />

      {/* Shine/highlight overlay */}
      <ellipse
        cx="24"
        cy="16"
        rx="14"
        ry="10"
        fill={`url(#${uniqueId}-shine)`}
      />

      {/* Inner glow for depth */}
      <circle
        cx="24"
        cy="24"
        r="16"
        fill={`url(#${uniqueId}-inner)`}
      />

      {/* Position number (optional) */}
      {showPosition && (
        <text
          x="24"
          y="24"
          textAnchor="middle"
          dominantBaseline="central"
          fill={config.textColor}
          fontSize={sizeValues.fontSize * (48 / sizeValues.width)}
          fontWeight={sizeValues.fontWeight}
          fontFamily="system-ui, -apple-system, sans-serif"
          style={{ userSelect: 'none' }}
        >
          {config.position}
        </text>
      )}
    </svg>
  );
};

/**
 * Alternativa simple con emoji para casos donde no se necesite el SVG
 */
export const MedallaEmoji: React.FC<{ medalla: 'oro' | 'plata' | 'bronce' }> = ({ medalla }) => {
  const emojis: Record<'oro' | 'plata' | 'bronce', string> = {
    oro: '\u{1F947}',    // Gold medal emoji
    plata: '\u{1F948}',  // Silver medal emoji
    bronce: '\u{1F949}', // Bronze medal emoji
  };

  const labels: Record<'oro' | 'plata' | 'bronce', string> = {
    oro: 'Medalla de oro - 1er lugar',
    plata: 'Medalla de plata - 2do lugar',
    bronce: 'Medalla de bronce - 3er lugar',
  };

  return (
    <span role="img" aria-label={labels[medalla]}>
      {emojis[medalla]}
    </span>
  );
};
