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
import { TIP_SEMINARA_FALLBACK, type TipSeminaraFromDB } from "ied-shared";
import { useState } from "react";
import { useDeleteTipSeminara } from "../../hooks/tipSeminara/useTipSeminaraMutations";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";

type Props = {
  tipSeminara: TipSeminaraFromDB;
  onClose: () => void;
};

export default function TipSeminaraDeleteDialog({
  tipSeminara,
  onClose,
}: Props) {
  const { data: tipoviSeminara = [] } = useFetchTipoviSeminara();
  const remove = useDeleteTipSeminara();
  const [choice, setChoice] = useState<"zamena" | "fallback" | null>(null);
  const [zamena, setZamena] = useState<TipSeminaraFromDB | null>(null);

  const canDelete =
    choice === "fallback" || (choice === "zamena" && zamena !== null);

  const onDelete = () =>
    remove.mutate(
      {
        id: tipSeminara._id,
        zamenaId: choice === "zamena" ? zamena?._id : undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Brisanje tipa seminara „{tipSeminara.tipSeminara}“
      </DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Svi seminari i sve sačuvane pretrage koje koriste „
          {tipSeminara.tipSeminara}“ biće izmenjeni. Ovo ne može da se poništi.
        </Alert>
        <RadioGroup
          value={choice}
          onChange={(e) => setChoice(e.target.value as typeof choice)}
        >
          <FormControlLabel
            value="zamena"
            control={<Radio />}
            label="Zameni drugim tipom seminara"
          />
          {choice === "zamena" && (
            <Autocomplete
              options={tipoviSeminara.filter((t) => t._id !== tipSeminara._id)}
              getOptionLabel={(t) => t.tipSeminara}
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
            label={`Ukloni iz svih zapisa (postaje „${TIP_SEMINARA_FALLBACK}“)`}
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
