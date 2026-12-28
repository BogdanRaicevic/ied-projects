import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { type DelatnostFromDBType, DelatnostSchema } from "ied-shared";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateDelatnost,
  useRenameDelatnost,
} from "../../hooks/delatnost/useDelatnostMutations";
import {
  pathOf,
  subtree,
  type Tree,
  visibleRows,
} from "../HierarchyPicker/tree";

type Props = {
  delatnost?: DelatnostFromDBType;
  /** For a new delatnost: the row it goes under. */
  parent?: DelatnostFromDBType;
  tree: Tree;
  onClose: () => void;
};

export default function DelatnostDialog({
  delatnost,
  parent,
  tree,
  onClose,
}: Props) {
  const create = useCreateDelatnost();
  const rename = useRenameDelatnost();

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
    defaultValues: {
      delatnost: delatnost?.delatnost ?? "",
      parent: delatnost?.parent ?? parent?._id ?? null,
    },
  });

  // Never the row itself or anything under it: that would make a loop.
  const parentOptions = useMemo(() => {
    const own = delatnost ? tree.byId.get(delatnost._id) : undefined;
    const excluded = new Set(own ? subtree(own).map((n) => n.id) : []);
    return visibleRows(tree, () => true).filter((n) => !excluded.has(n.id));
  }, [tree, delatnost]);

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
                    label="Nadređena delatnost"
                    margin="dense"
                    error={!!errors.parent}
                    helperText={errors.parent?.message}
                  />
                )}
              />
            )}
          />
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
