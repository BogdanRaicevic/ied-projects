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
import { TIP_FIRME_FALLBACK, type TipFirmeFromDBType } from "ied-shared";
import { useState } from "react";
import { useDeleteTipFirme } from "../../hooks/tipFirme/useTipFirmeMutations";
import { useGetTipoviFirme } from "../../hooks/tipFirme/useTipFirmeQueries";

type Props = {
  tipFirme: TipFirmeFromDBType;
  onClose: () => void;
};

export default function TipFirmeDeleteDialog({ tipFirme, onClose }: Props) {
  const { data: tipoviFirme = [] } = useGetTipoviFirme();
  const remove = useDeleteTipFirme();
  const [choice, setChoice] = useState<"zamena" | "fallback" | null>(null);
  const [zamena, setZamena] = useState<TipFirmeFromDBType | null>(null);

  const canDelete =
    choice === "fallback" || (choice === "zamena" && zamena !== null);

  const onDelete = () =>
    remove.mutate(
      {
        id: tipFirme._id,
        zamenaId: choice === "zamena" ? zamena?._id : undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Brisanje tipa firme „{tipFirme.tip_firme}“</DialogTitle>
      <DialogContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Sve firme i sve sačuvane pretrage koje koriste „{tipFirme.tip_firme}“
          biće izmenjene. Ovo ne može da se poništi.
        </Alert>
        <RadioGroup
          value={choice}
          onChange={(e) => setChoice(e.target.value as typeof choice)}
        >
          <FormControlLabel
            value="zamena"
            control={<Radio />}
            label="Zameni drugim tipom firme"
          />
          {choice === "zamena" && (
            <Autocomplete
              options={tipoviFirme.filter((t) => t._id !== tipFirme._id)}
              getOptionLabel={(t) => t.tip_firme}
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
            label={`Ukloni iz svih zapisa (postaje „${TIP_FIRME_FALLBACK}“)`}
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
