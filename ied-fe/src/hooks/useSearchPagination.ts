import type { MRT_PaginationState } from "material-react-table";
import { useState } from "react";

// Table paging that returns to the first page when the filters change.
export const useSearchPagination = (filters: object) => {
  const [pagination, setPagination] = useState<MRT_PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });
  const [lastFilters, setLastFilters] = useState(filters);

  // While rendering, not in an effect: that would first search the old page.
  if (filters !== lastFilters) {
    setLastFilters(filters);
    setPagination({ ...pagination, pageIndex: 0 });
  }

  return [pagination, setPagination] as const;
};
