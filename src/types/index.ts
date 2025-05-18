export interface ImageEntry {
  id: string;
  imageUrl: string;
  name: string;
  location: string;
  category: string;
  comment: string;
  createdAt: number;
}

export type SortField = 'name' | 'location' | 'category' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}