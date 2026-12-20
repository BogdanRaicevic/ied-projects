import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";
import axios from "axios";
import { useMemo, useState } from "react";
import { useDeleteMesto } from "../../hooks/mesto/useMestoMutations";
import {
  pathOf,
  type Tree,
  type TreeNode,
  visibleRows,
} from "../HierarchyPicker/tree";

type Props = {
  node: TreeNode;
  tree: Tree;
  onClose: () => void;
};

export default function MestoDeleteDialog({ node, tree, onClose }: Props) {
  const remove = useDeleteMesto();
  const [choice, setChoice] = useState<"zamena" | "remove" | null>(null);
  const [zamena, setZamena] = useState<TreeNode | null>(null);
  const options = useMemo(
    () => visibleRows(tree, () => true).filter((n) => n.id !== node.id),
    [tree, node],
  );

  const hasChildren = node.children.length > 0;
  const canDelete =
    !hasChildren &&
    (choice === "remove" || (choice === "zamena" && zamena !== null));

  const onDelete = () =>
    remove.mutate(
      { id: node.id, zamenaId: choice === "zamena" ? zamena?.id : undefined },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Brisanje mesta „{node.label}“</DialogTitle>
      <DialogContent>
        {hasChildren ? (
          <Alert severity="info">
            „{node.label}“ ima {node.children.length} podređenih mesta. Prvo ih
            premestite pod drugo mesto ili obrišite.
          </Alert>
        ) : (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Sve firme i sve sačuvane pretrage koje koriste „{node.label}“ biće
              izmenjene. Ovo ne može da se poništi.
            </Alert>
            <RadioGroup
              value={choice}
              onChange={(e) => setChoice(e.target.value as typeof choice)}
            >
              <FormControlLabel
                value="zamena"
                control={<Radio />}
                label="Zameni drugim mestom"
              />
              {choice === "zamena" && (
                <Autocomplete
                  options={options}
                  getOptionLabel={(n) => pathOf(tree, n)}
                  getOptionKey={(n) => n.id}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  value={zamena}
                  onChange={(_e, value) => setZamena(value)}
                  renderInput={(params) => (
                    <TextField {...params} label="Zamena" autoFocus />
                  )}
                  sx={{ ml: 4, mb: 1 }}
                />
              )}
              <FormControlLabel
                value="remove"
                control={<Radio />}
                label="Ukloni iz svih zapisa (firme ostaju bez mesta)"
              />
            </RadioGroup>
          </>
        )}
        {remove.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {(axios.isAxiosError(remove.error) &&
              remove.error.response?.data?.message) ||
              "Brisanje nije uspelo."}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Odustani</Button>
        <Button
          color="error"
          variant="contained"
          disabled={!canDelete || remove.isPending}
          onClick={onDelete}
        >
          Obriši
        </Button>
      </DialogActions>
    </Dialog>
  );
}
