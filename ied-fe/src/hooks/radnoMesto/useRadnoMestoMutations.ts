import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRadnoMesto, renameRadnoMesto } from "../../api/radno_mesto.api";
import { firmaKeys, pretrageKeys, radnoMestoKeys } from "../queryKeys";

export const useCreateRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRadnoMesto,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: radnoMestoKeys.all }),
  });
};

// A rename rewrites zaposleni and saved pretrage too.
export const useRenameRadnoMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameRadnoMesto,
    onSuccess: () =>
      Promise.all(
        [radnoMestoKeys.all, firmaKeys.all, pretrageKeys.all].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
};
