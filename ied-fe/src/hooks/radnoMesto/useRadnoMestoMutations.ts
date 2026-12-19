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

// Rename and delete rewrite zaposleni and saved pretrage too.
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
    onSuccess: () => invalidateEverywhere(queryClient),
  });
};

export const useDeleteRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRadnoMesto,
    onSuccess: () => invalidateEverywhere(queryClient),
  });
};
