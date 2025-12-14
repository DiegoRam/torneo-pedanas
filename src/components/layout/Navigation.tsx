import React from 'react';
import { NavLink } from 'react-router-dom';

export interface NavigationProps {
  className?: string;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const HomeIcon: React.FC = () => (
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
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
  </svg>
);

const UsersIcon: React.FC = () => (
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
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
    />
  </svg>
);

const TargetIcon: React.FC = () => (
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
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const TrophyIcon: React.FC = () => (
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
);

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Inicio',
    icon: <HomeIcon />,
  },
  {
    to: '/participantes',
    label: 'Participantes',
    icon: <UsersIcon />,
  },
  {
    to: '/puntuaciones',
    label: 'Puntuaciones',
    icon: <TargetIcon />,
  },
  {
    to: '/clasificacion',
    label: 'Clasificacion',
    icon: <TrophyIcon />,
  },
];

export const Navigation: React.FC<NavigationProps> = ({ className = '' }) => {
  const baseStyles =
    'flex items-center gap-2 px-4 py-2 font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-light)] focus:ring-offset-2';

  const inactiveStyles = 'text-gray-600 hover:bg-gray-100 hover:text-[var(--color-light)]';

  const activeStyles =
    'bg-[var(--color-light-light)]/20 text-[var(--color-light)] border-b-2 border-[var(--color-light)]';

  return (
    <nav
      className={`bg-white shadow-sm border-b border-gray-200 ${className}`.trim()}
      role="navigation"
      aria-label="Navegacion principal"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="flex flex-wrap items-center justify-center gap-2 py-3 sm:justify-start sm:gap-4">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `${baseStyles} ${isActive ? activeStyles : inactiveStyles}`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.icon}
                    <span>{item.label}</span>
                    {isActive && <span className="sr-only">(pagina actual)</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};
