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
import { type RadnoMestoFromDBType, RadnoMestoSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateRadnoMesto,
  useRenameRadnoMesto,
} from "../../hooks/radnoMesto/useRadnoMestoMutations";

type Props = {
  radnoMesto?: RadnoMestoFromDBType;
  onClose: () => void;
};

export default function RadnoMestoDialog({ radnoMesto, onClose }: Props) {
  const create = useCreateRadnoMesto();
  const rename = useRenameRadnoMesto();
  const error = create.error ?? rename.error;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    z.input<typeof RadnoMestoSchema>,
    unknown,
    z.output<typeof RadnoMestoSchema>
  >({
    resolver: zodResolver(RadnoMestoSchema),
    defaultValues: { radno_mesto: radnoMesto?.radno_mesto ?? "" },
  });

  const onSubmit = handleSubmit((data) =>
    radnoMesto
      ? rename.mutate({ id: radnoMesto._id, data }, { onSuccess: onClose })
      : create.mutate(data, { onSuccess: onClose }),
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={onSubmit}>
        <DialogTitle>
          {radnoMesto ? "Izmena radnog mesta" : "Novo radno mesto"}
        </DialogTitle>
        <DialogContent>
          {radnoMesto && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Novi naziv biće upisan kod svih zaposlenih i u svim sačuvanim
              pretragama koje koriste „{radnoMesto.radno_mesto}“.
            </Alert>
          )}
          <Controller
            name="radno_mesto"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Naziv"
                autoFocus
                fullWidth
                margin="dense"
                error={!!errors.radno_mesto}
                helperText={errors.radno_mesto?.message}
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
