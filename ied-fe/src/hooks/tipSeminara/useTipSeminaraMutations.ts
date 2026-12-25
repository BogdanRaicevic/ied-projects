import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createTipSeminara,
  deleteTipSeminara,
  renameTipSeminara,
} from "../../api/tip_seminara.api";
import {
  firmaKeys,
  pretrageKeys,
  seminarKeys,
  tipSeminaraKeys,
} from "../queryKeys";

export const useCreateTipSeminara = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTipSeminara,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tipSeminaraKeys.all }),
  });
};

// Every screen maps the id to the name through the tipovi seminara list.
export const useRenameTipSeminara = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renameTipSeminara,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: tipSeminaraKeys.all,
        refetchType: "all",
      }),
  });
};

// Delete moves seminari and saved pretrage to another tip seminara.
export const useDeleteTipSeminara = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: deleteTipSeminara,
    onSuccess: () =>
      Promise.all(
        // "all": refetchOnMount is off, so cached seminari and firma searches
        // would otherwise keep the old tip seminara.
        [
          tipSeminaraKeys.all,
          seminarKeys.all,
          firmaKeys.all,
          pretrageKeys.all,
        ].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey, refetchType: "all" }),
        ),
      ),
  });
};
