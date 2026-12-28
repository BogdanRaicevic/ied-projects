import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import RadnoMestoDeleteDialog from "../Dialogs/RadnoMestoDeleteDialog";
import RadnoMestoDialog from "../Dialogs/RadnoMestoDialog";
import HierarchyLookupTable from "./HierarchyLookupTable";

const label = (r: RadnoMestoFromDBType) => r.radno_mesto;
const isLocked = (r: RadnoMestoFromDBType) =>
  r.radno_mesto === RADNO_MESTO_FALLBACK;

export default function RadnoMestoTable() {
  const { data = [], isLoading, isError } = useGetRadnaMesta();

  return (
    <HierarchyLookupTable
      items={data}
      isLoading={isLoading}
      isError={isError}
      label={label}
      isLocked={isLocked}
      texts={{
        add: "Dodaj radno mesto",
        empty: "Nema radnih mesta.",
        error: "Učitavanje radnih mesta nije uspelo.",
      }}
      renderEdit={(p) => (
        <RadnoMestoDialog
          radnoMesto={p.item}
          parent={p.parent}
          tree={p.tree}
          options={p.options}
          onClose={p.onClose}
        />
      )}
      renderDelete={(p) => (
        <RadnoMestoDeleteDialog
          radnoMesto={p.item}
          hasChildren={p.hasChildren}
          onClose={p.onClose}
        />
      )}
    />
  );
}
