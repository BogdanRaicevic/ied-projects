import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { createMesto, deleteMesto, updateMesto } from "../../api/mesto.api";
import { firmaKeys, mestoKeys, pretrageKeys, seminarKeys } from "../queryKeys";

const invalidate = (
  queryClient: QueryClient,
  queryKeys: readonly (readonly string[])[],
) =>
  Promise.all(
    queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );

export const useCreateMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMesto,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mestoKeys.all }),
  });
};

// The seminar firma report gets the mesto name from the BE.
export const useUpdateMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMesto,
    onSuccess: () => invalidate(queryClient, [mestoKeys.all, seminarKeys.all]),
  });
};

// Delete moves firme and saved pretrage to the zamena, or clears the mesto.
export const useDeleteMesto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: deleteMesto,
    onSuccess: () =>
      invalidate(queryClient, [
        mestoKeys.all,
        firmaKeys.all,
        pretrageKeys.all,
        seminarKeys.all,
      ]),
  });
};
