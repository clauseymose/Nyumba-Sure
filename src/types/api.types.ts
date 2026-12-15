export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page:       number;
    limit:      number;
    total:      number;
    totalPages: number;
  };
}

export interface PropertyFilters {
  // Existing filters — unchanged, fully backward compatible
  city?:      string;
  minPrice?:  number;
  maxPrice?:  number;
  bedrooms?:  number;
  amenities?: string[];
  search?:    string;
  page?:      number;
  limit?:     number;

  // New: radius search (point + distance)
  latitude?:  number;
  longitude?: number;
  radiusKm?:  number;

  // New: viewport/bounds search (map pan/zoom)
  north?: number;
  south?: number;
  east?:  number;
  west?:  number;
}