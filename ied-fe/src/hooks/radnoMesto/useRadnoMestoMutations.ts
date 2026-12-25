import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createRadnoMesto,
  deleteRadnoMesto,
  renameRadnoMesto,
} from "../../api/radno_mesto.api";
import { firmaKeys, pretrageKeys, radnoMestoKeys } from "../queryKeys";

// Delete moves zaposleni and saved pretrage to another radno mesto.
const invalidateEverywhere = (queryClient: QueryClient) =>
  Promise.all(
    [radnoMestoKeys.all, firmaKeys.all, pretrageKeys.all].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );

export const useCreateRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRadnoMesto,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: radnoMestoKeys.all }),
  });
};

export const useRenameRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameRadnoMesto,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: radnoMestoKeys.all }),
  });
};

export const useDeleteRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: deleteRadnoMesto,
    onSuccess: () => invalidateEverywhere(queryClient),
  });
};
