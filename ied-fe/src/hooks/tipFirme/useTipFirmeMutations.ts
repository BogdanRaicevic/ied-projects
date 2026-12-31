import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createTipFirme,
  deleteTipFirme,
  renameTipFirme,
} from "../../api/tip_firme.api";
import {
  firmaKeys,
  pretrageKeys,
  seminarKeys,
  tipFirmeKeys,
} from "../queryKeys";

const invalidate = (
  queryClient: QueryClient,
  queryKeys: readonly (readonly string[])[],
) =>
  Promise.all(
    queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );

export const useCreateTipFirme = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTipFirme,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tipFirmeKeys.all }),
  });
};

// The seminar firma report gets the tip firme name from the BE.
export const useRenameTipFirme = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameTipFirme,
    onSuccess: () =>
      invalidate(queryClient, [tipFirmeKeys.all, seminarKeys.all]),
  });
};

// Delete moves firme and saved pretrage to another tip firme.
export const useDeleteTipFirme = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: deleteTipFirme,
    onSuccess: () =>
      invalidate(queryClient, [
        tipFirmeKeys.all,
        firmaKeys.all,
        pretrageKeys.all,
        seminarKeys.all,
      ]),
  });
};
