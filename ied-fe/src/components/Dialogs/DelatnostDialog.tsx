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
import { type DelatnostFromDBType, DelatnostSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateDelatnost,
  useRenameDelatnost,
} from "../../hooks/delatnost/useDelatnostMutations";

type Props = {
  delatnost?: DelatnostFromDBType;
  onClose: () => void;
};

export default function DelatnostDialog({ delatnost, onClose }: Props) {
  const create = useCreateDelatnost();
  const rename = useRenameDelatnost();
  const error = create.error ?? rename.error;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof DelatnostSchema>,
    unknown,
    z.output<typeof DelatnostSchema>
  >({
    resolver: zodResolver(DelatnostSchema),
    defaultValues: { delatnost: delatnost?.delatnost ?? "" },
  });

  const onSubmit = handleSubmit((data) =>
    delatnost
      ? rename.mutate({ id: delatnost._id, data }, { onSuccess: onClose })
      : create.mutate(data, { onSuccess: onClose }),
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={onSubmit}>
        <DialogTitle>
          {delatnost ? "Izmena delatnosti" : "Nova delatnost"}
        </DialogTitle>
        <DialogContent>
          {delatnost && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Novi naziv važi za sve firme i sve sačuvane pretrage koje koriste
              „{delatnost.delatnost}“.
            </Alert>
          )}
          <Controller
            name="delatnost"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Naziv"
                autoFocus
                fullWidth
                margin="dense"
                error={!!errors.delatnost}
                helperText={errors.delatnost?.message}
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
