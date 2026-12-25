import { useIsFetching } from "@tanstack/react-query";
import { useSearchFilters } from "../../hooks/pretrage/useSearchFilters";
import { firmaKeys } from "../../hooks/queryKeys";
import { usePretragaStore } from "../../store/pretragaParameters.store";
import ExportDataButton from "../SaveDataButton";

export function ExportButtons() {
  const filters = usePretragaStore((state) => state.filters);
  const appliedFilters = useSearchFilters();
  // Pending only: a background refresh of the same rows must not block the export.
  const loadingTables = useIsFetching({
    queryKey: firmaKeys.searches(),
    predicate: (query) => query.state.status === "pending",
  });
  const isWaiting = filters !== appliedFilters || loadingTables > 0;

  return (
    <>
      <ExportDataButton
        exportSubject="firma"
        fileName="pretrage_firma"
        queryParameters={filters}
        isWaiting={isWaiting}
      />
      <ExportDataButton
        exportSubject="zaposleni"
        fileName="pretrage_zaposleni"
        queryParameters={filters}
        isWaiting={isWaiting}
      />
    </>
  );
}
