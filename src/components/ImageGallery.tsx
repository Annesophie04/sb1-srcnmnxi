import React from 'react';
import { ImageEntry, SortConfig } from '../types';
import { Trash2, MapPin, Tag, MessageCircle, ArrowUpDown } from 'lucide-react';

interface ImageGalleryProps {
  images: ImageEntry[];
  onRemoveImage: (id: string) => void;
  sortConfig: SortConfig;
  onSort: (field: SortConfig['field']) => void;
}

export function ImageGallery({ images, onRemoveImage, sortConfig, onSort }: ImageGalleryProps) {
  if (images.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <p className="text-gray-500 dark:text-gray-400">No images yet. Add your first image above!</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white dark:bg-gray-800 rounded-lg shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Preview
              </th>
              <th 
                scope="col" 
                onClick={() => onSort('name')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <div className="flex items-center space-x-1">
                  <span>Name</span>
                  <ArrowUpDown size={14} className={sortConfig.field === 'name' ? 'text-blue-500' : 'text-gray-400'} />
                </div>
              </th>
              <th 
                scope="col"
                onClick={() => onSort('location')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <div className="flex items-center space-x-1">
                  <span>Location</span>
                  <ArrowUpDown size={14} className={sortConfig.field === 'location' ? 'text-blue-500' : 'text-gray-400'} />
                </div>
              </th>
              <th 
                scope="col"
                onClick={() => onSort('category')}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                <div className="flex items-center space-x-1">
                  <span>Category</span>
                  <ArrowUpDown size={14} className={sortConfig.field === 'category' ? 'text-blue-500' : 'text-gray-400'} />
                </div>
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Comment
              </th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {images.map((image) => (
              <tr key={image.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="h-16 w-16 rounded overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <img 
                      src={image.imageUrl} 
                      alt={image.name} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{image.name}</div>
                </td>
                <td className="px-6 py-4">
                  {image.location ? (
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-300">
                      <MapPin size={16} className="mr-1 text-gray-400" />
                      {image.location}
                    </div>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500 text-sm">—</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {image.category ? (
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-300">
                      <Tag size={16} className="mr-1 text-gray-400" />
                      {image.category}
                    </div>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500 text-sm">—</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {image.comment ? (
                    <div className="flex items-start text-sm text-gray-500 dark:text-gray-300">
                      <MessageCircle size={16} className="mr-1 mt-0.5 flex-shrink-0 text-gray-400" />
                      <span className="line-clamp-2">{image.comment}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500 text-sm">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => onRemoveImage(image.id)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900 transition-colors"
                    aria-label={`Delete ${image.name}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}