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
import { DELATNOST_FALLBACK, type DelatnostFromDBType } from "ied-shared";
import { useState } from "react";
import { useDeleteDelatnost } from "../../hooks/delatnost/useDelatnostMutations";
import { useGetDelatnosti } from "../../hooks/delatnost/useDelatnostQueries";

type Props = {
  delatnost: DelatnostFromDBType;
  hasChildren: boolean;
  onClose: () => void;
};

export default function DelatnostDeleteDialog({
  delatnost,
  hasChildren,
  onClose,
}: Props) {
  const { data: delatnosti = [] } = useGetDelatnosti();
  const remove = useDeleteDelatnost();
  const [choice, setChoice] = useState<"zamena" | "fallback" | null>(null);
  const [zamena, setZamena] = useState<DelatnostFromDBType | null>(null);

  const canDelete =
    !hasChildren &&
    (choice === "fallback" || (choice === "zamena" && zamena !== null));

  const onDelete = () =>
    remove.mutate(
      {
        id: delatnost._id,
        zamenaId: choice === "zamena" ? zamena?._id : undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Brisanje delatnosti „{delatnost.delatnost}“</DialogTitle>
      <DialogContent>
        {hasChildren ? (
          <Alert severity="info">
            „{delatnost.delatnost}“ ima podređene delatnosti. Prvo ih premestite
            pod drugu delatnost ili obrišite.
          </Alert>
        ) : (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Sve firme i sve sačuvane pretrage koje koriste „
              {delatnost.delatnost}“ biće izmenjene. Ovo ne može da se poništi.
            </Alert>
            <RadioGroup
              value={choice}
              onChange={(e) => setChoice(e.target.value as typeof choice)}
            >
              <FormControlLabel
                value="zamena"
                control={<Radio />}
                label="Zameni drugom delatnošću"
              />
              {choice === "zamena" && (
                <Autocomplete
                  options={delatnosti.filter((t) => t._id !== delatnost._id)}
                  getOptionLabel={(t) => t.delatnost}
                  isOptionEqualToValue={(a, b) => a._id === b._id}
                  value={zamena}
                  onChange={(_e, value) => setZamena(value)}
                  renderInput={(params) => (
                    <TextField {...params} label="Zamena" autoFocus />
                  )}
                  sx={{ ml: 4, mb: 1 }}
                />
              )}
              <FormControlLabel
                value="fallback"
                control={<Radio />}
                label={`Ukloni iz svih zapisa (postaje „${DELATNOST_FALLBACK}“)`}
              />
            </RadioGroup>
          </>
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
