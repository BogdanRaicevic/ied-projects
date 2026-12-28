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
import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import { useState } from "react";
import { useDeleteRadnoMesto } from "../../hooks/radnoMesto/useRadnoMestoMutations";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";

type Props = {
  radnoMesto: RadnoMestoFromDBType;
  hasChildren: boolean;
  onClose: () => void;
};

export default function RadnoMestoDeleteDialog({
  radnoMesto,
  hasChildren,
  onClose,
}: Props) {
  const { data: radnaMesta = [] } = useGetRadnaMesta();
  const remove = useDeleteRadnoMesto();
  const [choice, setChoice] = useState<"zamena" | "fallback" | null>(null);
  const [zamena, setZamena] = useState<RadnoMestoFromDBType | null>(null);

  const canDelete =
    !hasChildren &&
    (choice === "fallback" || (choice === "zamena" && zamena !== null));

  const onDelete = () =>
    remove.mutate(
      {
        id: radnoMesto._id,
        zamenaId: choice === "zamena" ? zamena?._id : undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Brisanje radnog mesta „{radnoMesto.radno_mesto}“
      </DialogTitle>
      <DialogContent>
        {hasChildren ? (
          <Alert severity="info">
            „{radnoMesto.radno_mesto}“ ima podređena radna mesta. Prvo ih
            premestite pod drugo radno mesto ili obrišite.
          </Alert>
        ) : (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Svi zaposleni i sve sačuvane pretrage koje koriste „
              {radnoMesto.radno_mesto}“ biće izmenjeni. Ovo ne može da se
              poništi.
            </Alert>
            <RadioGroup
              value={choice}
              onChange={(e) => setChoice(e.target.value as typeof choice)}
            >
              <FormControlLabel
                value="zamena"
                control={<Radio />}
                label="Zameni drugim radnim mestom"
              />
              {choice === "zamena" && (
                <Autocomplete
                  options={radnaMesta.filter((r) => r._id !== radnoMesto._id)}
                  getOptionLabel={(r) => r.radno_mesto}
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
                label={`Ukloni iz svih zapisa (postaje „${RADNO_MESTO_FALLBACK}“)`}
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
