import { DELATNOST_FALLBACK, type DelatnostFromDBType } from "ied-shared";
import { useGetDelatnosti } from "../../hooks/delatnost/useDelatnostQueries";
import DelatnostDeleteDialog from "../Dialogs/DelatnostDeleteDialog";
import DelatnostDialog from "../Dialogs/DelatnostDialog";
import HierarchyLookupTable from "./HierarchyLookupTable";

const label = (d: DelatnostFromDBType) => d.delatnost;
const isLocked = (d: DelatnostFromDBType) => d.delatnost === DELATNOST_FALLBACK;

export default function DelatnostTable() {
  const { data = [], isLoading, isError } = useGetDelatnosti();

  return (
    <HierarchyLookupTable
      items={data}
      isLoading={isLoading}
      isError={isError}
      label={label}
      isLocked={isLocked}
      texts={{
        add: "Dodaj delatnost",
        empty: "Nema delatnosti.",
        error: "Učitavanje delatnosti nije uspelo.",
      }}
      renderEdit={(p) => (
        <DelatnostDialog
          delatnost={p.item}
          parent={p.parent}
          tree={p.tree}
          options={p.options}
          onClose={p.onClose}
        />
      )}
      renderDelete={(p) => (
        <DelatnostDeleteDialog
          delatnost={p.item}
          hasChildren={p.hasChildren}
          onClose={p.onClose}
        />
      )}
    />
  );
}
