import React from 'react';
import { Search, SunMoon, LayoutGrid, LayoutList } from 'lucide-react';

interface HeaderProps {
  filter: string;
  onFilterChange: (value: string) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onDarkModeToggle: () => void;
  onToggleSanctuaire: () => void;
}

export function Header({ 
  filter, 
  onFilterChange, 
  viewMode,
  onViewModeChange,
  onDarkModeToggle,
  onToggleSanctuaire
}: HeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-4 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Image Catalog
        </h1>
        
        <div className="flex flex-1 md:max-w-md">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={filter}
              onChange={(e) => onFilterChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Search images..."
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="bg-gray-100 dark:bg-gray-700 rounded-md p-1 flex">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded ${
                viewMode === 'grid' 
                  ? 'bg-white dark:bg-gray-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded ${
                viewMode === 'table' 
                  ? 'bg-white dark:bg-gray-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
              aria-label="Table view"
            >
              <LayoutList size={18} />
            </button>
          </div>
          
          <button 
            onClick={onDarkModeToggle}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Toggle dark mode"
          >
            <SunMoon size={18} />
          </button>

          <button
            onClick={onToggleSanctuaire}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            Sanctuaire
          </button>
        </div>
      </div>
    </header>
  );
}