import { usePretragaStore } from "../../store/pretragaParameters.store";
import ExportDataButton from "../SaveDataButton";

export function ExportButtons() {
  const filters = usePretragaStore((state) => state.filters);

  return (
    <>
      <ExportDataButton
        exportSubject="firma"
        fileName="pretrage_firma"
        queryParameters={filters}
      />
      <ExportDataButton
        exportSubject="zaposleni"
        fileName="pretrage_zaposleni"
        queryParameters={filters}
      />
    </>
  );
}
