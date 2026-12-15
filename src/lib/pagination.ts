export interface PaginationParams {
  page:  number;
  limit: number;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page:       number;
    limit:      number;
    total:      number;
    totalPages: number;
    hasMore:    boolean;
  };
}

export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page  = Math.max(1, Number(searchParams.get("page"))  || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
  return { page, limit };
}

export function getSkipTake(params: PaginationParams) {
  return {
    skip: (params.page - 1) * params.limit,
    take: params.limit,
  };
}

export function buildPaginationResult<T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginationResult<T> {
  const totalPages = Math.ceil(total / params.limit);
  return {
    data,
    pagination: {
      page:       params.page,
      limit:      params.limit,
      total,
      totalPages,
      hasMore:    params.page < totalPages,
    },
  };
}