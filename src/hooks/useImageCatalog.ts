import { useState, useEffect } from 'react';
import { ImageEntry, SortConfig } from '../types';

const STORAGE_KEY = 'image-catalog';

export function useImageCatalog() {
  const [images, setImages] = useState<ImageEntry[]>(() => {
    const savedImages = localStorage.getItem(STORAGE_KEY);
    return savedImages ? JSON.parse(savedImages) : [];
  });

  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'createdAt',
    direction: 'desc'
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
  }, [images]);

  const addImage = (imageEntry: Omit<ImageEntry, 'id' | 'createdAt'>) => {
    const newImage: ImageEntry = {
      ...imageEntry,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };
    setImages(prev => [newImage, ...prev]);
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(image => image.id !== id));
  };

  const filteredImages = images.filter(image => {
    if (!filter) return true;
    const searchTerm = filter.toLowerCase();
    return (
      image.name.toLowerCase().includes(searchTerm) ||
      image.location.toLowerCase().includes(searchTerm) ||
      image.category.toLowerCase().includes(searchTerm) ||
      image.comment.toLowerCase().includes(searchTerm)
    );
  });

  const sortedImages = [...filteredImages].sort((a, b) => {
    const { field, direction } = sortConfig;
    
    if (a[field] < b[field]) {
      return direction === 'asc' ? -1 : 1;
    }
    if (a[field] > b[field]) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const handleSort = (field: SortConfig['field']) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  return {
    images: sortedImages,
    addImage,
    removeImage,
    filter,
    setFilter,
    sortConfig,
    handleSort
  };
}