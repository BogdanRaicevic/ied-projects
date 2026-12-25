import { debounce } from "es-toolkit";
import { useEffect, useState } from "react";
import { usePretragaStore } from "../../store/pretragaParameters.store";

// The filters to search by. Waits until typing stops, so the table doesn't
// search and re-render on every letter.
export const useSearchFilters = () => {
  const [filters, setFilters] = useState(
    () => usePretragaStore.getState().filters,
  );

  useEffect(() => {
    const update = debounce(
      () => setFilters(usePretragaStore.getState().filters),
      300,
    );
    const unsubscribe = usePretragaStore.subscribe(update);
    return () => {
      unsubscribe();
      update.cancel();
    };
  }, []);

  return filters;
};
