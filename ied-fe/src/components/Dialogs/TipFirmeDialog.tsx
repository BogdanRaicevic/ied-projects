import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import axios from "axios";
import { type TipFirmeFromDBType, TipFirmeSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateTipFirme,
  useRenameTipFirme,
} from "../../hooks/tipFirme/useTipFirmeMutations";

type Props = {
  tipFirme?: TipFirmeFromDBType;
  onClose: () => void;
};

export default function TipFirmeDialog({ tipFirme, onClose }: Props) {
  const create = useCreateTipFirme();
  const rename = useRenameTipFirme();
  const error = create.error ?? rename.error;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof TipFirmeSchema>,
    unknown,
    z.output<typeof TipFirmeSchema>
  >({
    resolver: zodResolver(TipFirmeSchema),
    defaultValues: { tip_firme: tipFirme?.tip_firme ?? "" },
  });

  const onSubmit = handleSubmit((data) =>
    tipFirme
      ? rename.mutate({ id: tipFirme._id, data }, { onSuccess: onClose })
      : create.mutate(data, { onSuccess: onClose }),
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={onSubmit}>
        <DialogTitle>
          {tipFirme ? "Izmena tipa firme" : "Novi tip firme"}
        </DialogTitle>
        <DialogContent>
          {tipFirme && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Novi naziv važi za sve firme i sve sačuvane pretrage koje koriste
              „{tipFirme.tip_firme}“.
            </Alert>
          )}
          <Controller
            name="tip_firme"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Naziv"
                autoFocus
                fullWidth
                margin="dense"
                error={!!errors.tip_firme}
                helperText={errors.tip_firme?.message}
              />
            )}
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {(axios.isAxiosError(error) && error.response?.data?.message) ||
                "Čuvanje nije uspelo."}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Odustani</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={create.isPending || rename.isPending}
          >
            Sačuvaj
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
