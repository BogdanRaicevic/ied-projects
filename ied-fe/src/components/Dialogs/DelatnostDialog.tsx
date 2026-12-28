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
import { type DelatnostFromDBType, DelatnostSchema } from "ied-shared";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  useCreateDelatnost,
  useRenameDelatnost,
} from "../../hooks/delatnost/useDelatnostMutations";
import { changedFields } from "../../utils/form";
import ParentAutocomplete from "../HierarchyPicker/ParentAutocomplete";
import type { Tree, TreeNode } from "../HierarchyPicker/tree";

type Props = {
  delatnost?: DelatnostFromDBType;
  /** For a new delatnost: the row it goes under. */
  parent?: DelatnostFromDBType;
  tree: Tree;
  /** Rows this one may be moved under. */
  options: TreeNode[];
  onClose: () => void;
};

export default function DelatnostDialog({
  delatnost,
  parent,
  tree,
  options,
  onClose,
}: Props) {
  const create = useCreateDelatnost();
  const rename = useRenameDelatnost();

  const {
    control,
    handleSubmit,
    formState: { errors, dirtyFields },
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

  // An edit sends only what was changed, so a stale form cannot undo a move.
  const onSubmit = handleSubmit((data) =>
    delatnost
      ? rename.mutate(
          { id: delatnost._id, data: changedFields(data, dirtyFields) },
          { onSuccess: onClose },
        )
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
              <ParentAutocomplete
                tree={tree}
                options={options}
                value={field.value}
                onChange={field.onChange}
                label="Nadređena delatnost"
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
