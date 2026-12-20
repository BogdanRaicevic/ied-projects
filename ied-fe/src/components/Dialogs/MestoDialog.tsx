import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import axios from "axios";
import {
  MESTO_TIP,
  type MestoFromDBType,
  MestoSchema,
  type MestoTip,
} from "ied-shared";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateMesto,
  useUpdateMesto,
} from "../../hooks/mesto/useMestoMutations";
import { pathOf, type Tree, visibleRows } from "../HierarchyPicker/tree";

export const TIP_LABEL: Record<MestoTip, string> = {
  drzava: "Država",
  region: "Region",
  grad: "Grad",
  mesto: "Mesto",
};

const TIPOVI = Object.values(MESTO_TIP);

type Props = {
  mesto?: MestoFromDBType;
  /** For a new mesto: the row it goes under. */
  parent?: MestoFromDBType;
  tree: Tree;
  mesta: MestoFromDBType[];
  onClose: () => void;
};

export default function MestoDialog({
  mesto,
  parent,
  tree,
  mesta,
  onClose,
}: Props) {
  const create = useCreateMesto();
  const update = useUpdateMesto();
  const error = create.error ?? update.error;

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<
    z.input<typeof MestoSchema>,
    unknown,
    z.output<typeof MestoSchema>
  >({
    resolver: zodResolver(MestoSchema),
    defaultValues: mesto ?? {
      naziv_mesto: "",
      postanski_broj: "",
      // One rank below the parent; a new root is a plain mesto.
      tip: parent
        ? (TIPOVI[TIPOVI.indexOf(parent.tip) + 1] ?? MESTO_TIP.mesto)
        : MESTO_TIP.mesto,
      parent: parent?._id ?? null,
    },
  });

  // Only rows that rank above the chosen tip (that leaves out everything under
  // it), and never the row itself.
  const tip = watch("tip");
  const parentOptions = useMemo(() => {
    const above = new Set(TIPOVI.slice(0, TIPOVI.indexOf(tip)));
    const tipOf = new Map(mesta.map((m) => [m._id, m.tip]));
    return visibleRows(tree, () => true).filter(
      (node) =>
        node.id !== mesto?._id &&
        above.has(tipOf.get(node.id) ?? MESTO_TIP.mesto),
    );
  }, [tree, mesta, tip, mesto]);

  const onSubmit = handleSubmit((data) =>
    mesto
      ? update.mutate({ id: mesto._id, data }, { onSuccess: onClose })
      : create.mutate(data, { onSuccess: onClose }),
  );

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={onSubmit}>
        <DialogTitle>{mesto ? "Izmena mesta" : "Novo mesto"}</DialogTitle>
        <DialogContent>
          <Controller
            name="naziv_mesto"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Naziv"
                autoFocus
                fullWidth
                margin="dense"
                error={!!errors.naziv_mesto}
                helperText={errors.naziv_mesto?.message}
              />
            )}
          />
          <Controller
            name="postanski_broj"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ""}
                label="Poštanski broj"
                fullWidth
                margin="dense"
                error={!!errors.postanski_broj}
                helperText={errors.postanski_broj?.message}
              />
            )}
          />
          <Controller
            name="tip"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Tip" fullWidth margin="dense">
                {TIPOVI.map((t) => (
                  <MenuItem key={t} value={t}>
                    {TIP_LABEL[t]}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="parent"
            control={control}
            render={({ field }) => (
              <Autocomplete
                options={parentOptions}
                getOptionLabel={(node) => pathOf(tree, node)}
                getOptionKey={(node) => node.id}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                value={(field.value && tree.byId.get(field.value)) || null}
                onChange={(_e, node) => field.onChange(node?.id ?? null)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Nadređeno mesto"
                    margin="dense"
                    error={!!errors.parent}
                    helperText={errors.parent?.message}
                  />
                )}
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
            disabled={create.isPending || update.isPending}
          >
            Sačuvaj
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
