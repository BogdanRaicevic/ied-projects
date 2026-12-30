import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CreatePrijavaType,
  PrijavaZodType,
  SeminarFormType,
  SertifikatType,
  UpdateSeminarType,
} from "ied-shared";
import { generateSertifikatPdfBatch } from "../../api/docx.api";
import {
  createPrijava,
  createSeminar,
  deletePrijava,
  deleteSeminar,
  setNoShow,
  transferPrijava,
  updateSeminar,
} from "../../api/seminari.api";
import { firmaKeys, seminarKeys } from "../queryKeys";

// The BE also changes the PRIJAVA line in the firma and zaposleni komentar.
const invalidatePrijava = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: seminarKeys.all });
  // "all": refetchOnMount is off, so the cached firma page would keep the old
  // komentar and write it back on save.
  queryClient.invalidateQueries({
    queryKey: firmaKeys.all,
    refetchType: "all",
  });
};

const invalidateSeminari = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: seminarKeys.all });
  queryClient.invalidateQueries({ queryKey: seminarKeys.options });
};

export function useDeleteSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { successMessage: "Uspešno obrisano." },
    mutationFn: (id: string) => deleteSeminar(id),
    onSettled: () => invalidateSeminari(queryClient),
  });
}

export function useCreateSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (seminarData: SeminarFormType) => createSeminar(seminarData),
    onSuccess: () => invalidateSeminari(queryClient),
  });
}

export function useUpdateSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, changes }: { id: string; changes: UpdateSeminarType }) =>
      updateSeminar(id, changes),
    onSuccess: () => invalidateSeminari(queryClient),
  });
}

export function useDeletePrijavaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      zaposleniId,
      seminarId,
    }: {
      zaposleniId: string;
      seminarId: string;
    }) => deletePrijava(zaposleniId, seminarId),
    meta: { successMessage: "Uspešno obrisano." },
    onSettled: () => invalidatePrijava(queryClient),
  });
}

export function useNoShowMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      zaposleniId,
      seminarId,
      noShow,
    }: {
      zaposleniId: string;
      seminarId: string;
      noShow: boolean;
    }) => setNoShow(zaposleniId, seminarId, noShow),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
    },
  });
}

export function useTransferPrijavaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      zaposleniId,
      fromId,
      toId,
      prisustvo,
    }: {
      zaposleniId: string;
      fromId: string;
      toId: string;
      prisustvo: PrijavaZodType["prisustvo"];
    }) => transferPrijava(zaposleniId, fromId, toId, prisustvo),
    onSuccess: () => invalidatePrijava(queryClient),
  });
}

export function useCreatePrijavaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      seminarId,
      prijava,
    }: {
      seminarId: string;
      prijava: CreatePrijavaType;
    }) => createPrijava(seminarId, prijava),
    onSuccess: () => invalidatePrijava(queryClient),
  });
}

export function useGenerateSertifikatiMutation() {
  return useMutation({
    mutationFn: (sertifikati: SertifikatType[]) =>
      generateSertifikatPdfBatch(sertifikati),
    meta: { successMessage: "Preuzimanje je pokrenuto." },
  });
}
