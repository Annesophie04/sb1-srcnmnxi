import React from 'react';
import { ImageEntry } from '../types';
import { Trash2, MapPin, Tag, MessageCircle } from 'lucide-react';

interface CardGalleryProps {
  images: ImageEntry[];
  onRemoveImage: (id: string) => void;
}

export function CardGallery({ images, onRemoveImage }: CardGalleryProps) {
  if (images.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <p className="text-gray-500 dark:text-gray-400">No images yet. Add your first image above!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {images.map((image) => (
        <div 
          key={image.id} 
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow"
        >
          <div className="relative aspect-video bg-gray-100 dark:bg-gray-700">
            <img
              src={image.imageUrl}
              alt={image.name}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => onRemoveImage(image.id)}
              className="absolute top-2 right-2 p-1.5 bg-white/80 dark:bg-black/50 rounded-full 
                hover:bg-white dark:hover:bg-black text-red-500 
                shadow-sm transition-all"
              aria-label={`Delete ${image.name}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
          
          <div className="p-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {image.name}
            </h3>
            
            <div className="space-y-2">
              {image.location && (
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <MapPin size={16} className="mr-1.5 text-gray-400" />
                  <span>{image.location}</span>
                </div>
              )}
              
              {image.category && (
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <Tag size={16} className="mr-1.5 text-gray-400" />
                  <span>{image.category}</span>
                </div>
              )}
              
              {image.comment && (
                <div className="flex items-start text-sm text-gray-600 dark:text-gray-300">
                  <MessageCircle size={16} className="mr-1.5 mt-0.5 flex-shrink-0 text-gray-400" />
                  <span className="line-clamp-3">{image.comment}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}