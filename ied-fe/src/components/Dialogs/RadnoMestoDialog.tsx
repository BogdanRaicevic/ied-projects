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
import { type RadnoMestoFromDBType, RadnoMestoSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateRadnoMesto,
  useRenameRadnoMesto,
} from "../../hooks/radnoMesto/useRadnoMestoMutations";
import { changedFields } from "../../utils/form";
import ParentAutocomplete from "../HierarchyPicker/ParentAutocomplete";
import type { Tree, TreeNode } from "../HierarchyPicker/tree";

type Props = {
  radnoMesto?: RadnoMestoFromDBType;
  /** For a new radno mesto: the row it goes under. */
  parent?: RadnoMestoFromDBType;
  tree: Tree;
  /** Rows this one may be moved under. */
  options: TreeNode[];
  onClose: () => void;
};

export default function RadnoMestoDialog({
  radnoMesto,
  parent,
  tree,
  options,
  onClose,
}: Props) {
  const create = useCreateRadnoMesto();
  const rename = useRenameRadnoMesto();

  const {
    control,
    handleSubmit,
    formState: { errors, dirtyFields },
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

  // An edit sends only what was changed, so a stale form cannot undo a move.
  const onSubmit = handleSubmit((data) =>
    radnoMesto
      ? rename.mutate(
          { id: radnoMesto._id, data: changedFields(data, dirtyFields) },
          { onSuccess: onClose },
        )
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
              <ParentAutocomplete
                tree={tree}
                options={options}
                value={field.value}
                onChange={field.onChange}
                label="Nadređeno radno mesto"
                error={errors.parent?.message}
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
