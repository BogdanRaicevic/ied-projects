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
import { type RadnoMestoFromDBType, RadnoMestoSchema } from "ied-shared";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateRadnoMesto,
  useRenameRadnoMesto,
} from "../../hooks/radnoMesto/useRadnoMestoMutations";
import {
  pathOf,
  subtree,
  type Tree,
  visibleRows,
} from "../HierarchyPicker/tree";

type Props = {
  radnoMesto?: RadnoMestoFromDBType;
  /** For a new radno mesto: the row it goes under. */
  parent?: RadnoMestoFromDBType;
  tree: Tree;
  onClose: () => void;
};

export default function RadnoMestoDialog({
  radnoMesto,
  parent,
  tree,
  onClose,
}: Props) {
  const create = useCreateRadnoMesto();
  const rename = useRenameRadnoMesto();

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
    defaultValues: {
      radno_mesto: radnoMesto?.radno_mesto ?? "",
      parent: radnoMesto?.parent ?? parent?._id ?? null,
    },
  });

  // Never the row itself or anything under it: that would make a loop.
  const parentOptions = useMemo(() => {
    const own = radnoMesto ? tree.byId.get(radnoMesto._id) : undefined;
    const excluded = new Set(own ? subtree(own).map((n) => n.id) : []);
    return visibleRows(tree, () => true).filter((n) => !excluded.has(n.id));
  }, [tree, radnoMesto]);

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
                    label="Nadređeno radno mesto"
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
