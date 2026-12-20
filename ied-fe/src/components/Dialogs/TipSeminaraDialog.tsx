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
import { type TipSeminaraFromDB, TipSeminaraSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateTipSeminara,
  useRenameTipSeminara,
} from "../../hooks/tipSeminara/useTipSeminaraMutations";

type Props = {
  tipSeminara?: TipSeminaraFromDB;
  onClose: () => void;
};

export default function TipSeminaraDialog({ tipSeminara, onClose }: Props) {
  const create = useCreateTipSeminara();
  const rename = useRenameTipSeminara();
  const error = create.error ?? rename.error;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof TipSeminaraSchema>,
    unknown,
    z.output<typeof TipSeminaraSchema>
  >({
    resolver: zodResolver(TipSeminaraSchema),
    defaultValues: { tipSeminara: tipSeminara?.tipSeminara ?? "" },
  });

  const onSubmit = handleSubmit((data) =>
    tipSeminara
      ? rename.mutate({ id: tipSeminara._id, data }, { onSuccess: onClose })
      : create.mutate(data, { onSuccess: onClose }),
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={onSubmit}>
        <DialogTitle>
          {tipSeminara ? "Izmena tipa seminara" : "Novi tip seminara"}
        </DialogTitle>
        <DialogContent>
          <Controller
            name="tipSeminara"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Naziv"
                autoFocus
                fullWidth
                margin="dense"
                error={!!errors.tipSeminara}
                helperText={errors.tipSeminara?.message}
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
