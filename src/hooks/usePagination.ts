import { useState } from "react";

interface UsePaginationProps {
  totalPages:   number;
  initialPage?: number;
}

export function usePagination({ totalPages, initialPage = 1 }: UsePaginationProps) {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const goToPage    = (page: number) => setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  const goToNext    = () => goToPage(currentPage + 1);
  const goToPrev    = () => goToPage(currentPage - 1);
  const canGoNext   = currentPage < totalPages;
  const canGoPrev   = currentPage > 1;

  return { currentPage, goToPage, goToNext, goToPrev, canGoNext, canGoPrev };
}