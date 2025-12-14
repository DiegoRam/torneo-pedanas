/**
 * Layout Component
 *
 * Main application wrapper that provides consistent structure across all pages.
 * Includes Header, Navigation, and main content area with responsive design.
 */

import React from 'react';
import { Header } from './Header';
import { Navigation } from './Navigation';

export interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header Section */}
      <Header />

      {/* Navigation Section */}
      <Navigation />

      {/* Main Content Area */}
      <main
        className="flex-1 container mx-auto px-4 py-6 sm:px-6 lg:px-8 max-w-7xl"
        role="main"
      >
        {children}
      </main>

      {/* Footer (Optional - ready for future implementation) */}
      <footer
        className="bg-white border-t border-gray-200 mt-auto"
        role="contentinfo"
      >
        <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8 max-w-7xl">
          <p className="text-center text-sm text-gray-600">
            Torneo de Tiro con Pedanas &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
};
