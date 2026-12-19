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
import { RADNO_MESTO_FALLBACK, type RadnoMestoFromDBType } from "ied-shared";
import { useState } from "react";
import { useDeleteRadnoMesto } from "../../hooks/radnoMesto/useRadnoMestoMutations";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";

type Props = {
  radnoMesto: RadnoMestoFromDBType;
  onClose: () => void;
};

export default function RadnoMestoDeleteDialog({ radnoMesto, onClose }: Props) {
  const { data: radnaMesta = [] } = useGetRadnaMesta();
  const remove = useDeleteRadnoMesto();
  const [choice, setChoice] = useState<"zamena" | "fallback" | null>(null);
  const [zamena, setZamena] = useState<RadnoMestoFromDBType | null>(null);

  const canDelete =
    choice === "fallback" || (choice === "zamena" && zamena !== null);

  const onDelete = () =>
    remove.mutate(
      {
        id: radnoMesto._id,
        radnoMestoId: choice === "zamena" ? zamena?._id : undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Brisanje radnog mesta „{radnoMesto.radno_mesto}“
      </DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Svi zaposleni i sve sačuvane pretrage koje koriste „
          {radnoMesto.radno_mesto}“ biće izmenjeni. Ovo ne može da se poništi.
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
