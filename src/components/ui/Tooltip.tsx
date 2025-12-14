import React, { useState, useRef, useEffect, useId } from 'react';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  children: React.ReactElement;
  position?: TooltipPosition;
  delay?: number;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = 'top',
  delay = 300,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const timeoutRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

    const positions = {
      top: {
        top: rect.top + scrollTop - 8,
        left: rect.left + scrollLeft + rect.width / 2,
      },
      bottom: {
        top: rect.bottom + scrollTop + 8,
        left: rect.left + scrollLeft + rect.width / 2,
      },
      left: {
        top: rect.top + scrollTop + rect.height / 2,
        left: rect.left + scrollLeft - 8,
      },
      right: {
        top: rect.top + scrollTop + rect.height / 2,
        left: rect.right + scrollLeft + 8,
      },
    };

    setCoords(positions[position]);
  };

  const handleMouseEnter = () => {
    timeoutRef.current = window.setTimeout(() => {
      calculatePosition();
      setIsVisible(true);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  const handleFocus = () => {
    calculatePosition();
    setIsVisible(true);
  };

  const handleBlur = () => {
    setIsVisible(false);
  };

  const positionClasses = {
    top: '-translate-x-1/2 -translate-y-full',
    bottom: '-translate-x-1/2',
    left: '-translate-x-full -translate-y-1/2',
    right: '-translate-y-1/2',
  };

  const arrowClasses = {
    top: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45',
    bottom: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45',
    left: 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2 rotate-45',
    right: 'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45',
  };

  // Clone the child element and add event handlers
  const childElement = children as React.ReactElement<{
    onMouseEnter?: (e: React.MouseEvent) => void;
    onMouseLeave?: (e: React.MouseEvent) => void;
    onFocus?: (e: React.FocusEvent) => void;
    onBlur?: (e: React.FocusEvent) => void;
  }>;

  const trigger = (
    <div
      ref={triggerRef}
      onMouseEnter={(e) => {
        handleMouseEnter();
        childElement.props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        handleMouseLeave();
        childElement.props.onMouseLeave?.(e);
      }}
      onFocus={(e) => {
        handleFocus();
        childElement.props.onFocus?.(e);
      }}
      onBlur={(e) => {
        handleBlur();
        childElement.props.onBlur?.(e);
      }}
      aria-describedby={isVisible ? tooltipId : undefined}
      className="inline-block"
    >
      {children}
    </div>
  );

  return (
    <>
      {trigger}
      {isVisible && (
        <div
          id={tooltipId}
          role="tooltip"
          className={`
            fixed z-[200] px-3 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg shadow-lg
            pointer-events-none max-w-xs
            animate-tooltip-fade-in
            ${positionClasses[position]}
            ${className}
          `.trim()}
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
        >
          {content}

          {/* Arrow */}
          <div
            className={`
              absolute w-2 h-2 bg-gray-900
              ${arrowClasses[position]}
            `.trim()}
          />
        </div>
      )}
    </>
  );
};

export interface TooltipTriggerProps {
  children: React.ReactNode;
  className?: string;
}

export const TooltipTrigger: React.FC<TooltipTriggerProps> = ({ children, className = '' }) => {
  return (
    <div className={`inline-block ${className}`.trim()}>
      {children}
    </div>
  );
};
