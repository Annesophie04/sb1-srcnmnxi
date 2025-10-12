import React, { useState, useEffect } from 'react';
import { ImageForm } from './ImageForm';
import { ImageGallery } from './ImageGallery';
import { CardGallery } from './CardGallery';
import { Header } from './Header';
import { useImageCatalog } from '../hooks/useImageCatalog';

import AshitoElenaSanctuaire from './AshitoElenaSanctuaire';

export function ImageCatalog() {
  const {
    images,
    addImage,
    removeImage,
    filter,
    setFilter,
    sortConfig,
    handleSort
  } = useImageCatalog();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [showSanctuaire, setShowSanctuaire] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('darkMode') === 'true' ||
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const toggleSanctuaire = () => {
    setShowSanctuaire(prev => !prev);
  };

  if (showSanctuaire) {
    return <AshitoElenaSanctuaire />;
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <Header 
          filter={filter} 
          onFilterChange={setFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onDarkModeToggle={toggleDarkMode}
          onToggleSanctuaire={toggleSanctuaire}
        />
        
        <ImageForm onAddImage={addImage} />
        
        <div className="mb-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {images.length} {images.length === 1 ? 'image' : 'images'} found
            {filter && ` matching "${filter}"`}
          </p>
        </div>
        
        {viewMode === 'grid' ? (
          <CardGallery 
            images={images} 
            onRemoveImage={removeImage} 
          />
        ) : (
          <ImageGallery 
            images={images} 
            onRemoveImage={removeImage}
            sortConfig={sortConfig}
            onSort={handleSort}
          />
        )}
      </div>
    </div>
  );
}