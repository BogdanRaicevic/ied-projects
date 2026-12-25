import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createDelatnost,
  deleteDelatnost,
  renameDelatnost,
} from "../../api/delatnosti.api";
import {
  delatnostKeys,
  firmaKeys,
  pretrageKeys,
  seminarKeys,
} from "../queryKeys";

const invalidate = (
  queryClient: QueryClient,
  queryKeys: readonly (readonly string[])[],
) =>
  Promise.all(
    // "all": refetchOnMount is off, so cached firma pages and seminar reports
    // would otherwise keep the old delatnost.
    queryKeys.map((queryKey) =>
      queryClient.invalidateQueries({ queryKey, refetchType: "all" }),
    ),
  );

export const useCreateDelatnost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDelatnost,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: delatnostKeys.all }),
  });
};

// The seminar firma report gets the delatnost name from the BE.
export const useRenameDelatnost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameDelatnost,
    onSuccess: () =>
      invalidate(queryClient, [delatnostKeys.all, seminarKeys.all]),
  });
};

// Delete moves firme and saved pretrage to another delatnost.
export const useDeleteDelatnost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: deleteDelatnost,
    onSuccess: () =>
      invalidate(queryClient, [
        delatnostKeys.all,
        firmaKeys.all,
        pretrageKeys.all,
        seminarKeys.all,
      ]),
  });
};
