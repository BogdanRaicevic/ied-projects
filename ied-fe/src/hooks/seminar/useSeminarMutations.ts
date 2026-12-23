import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  PrijavaZodType,
  SeminarZodType,
  SertifikatType,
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

export function useDeleteSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSeminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
    },
  });
}

export function useCreateSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (seminarData: SeminarZodType) => createSeminar(seminarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
    },
  });
}

export function useUpdateSeminarMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (seminarData: SeminarZodType) => updateSeminar(seminarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
      // "all": refetchOnMount is off, so the cached firma page would keep the old
      // komentar and write it back on save.
      queryClient.invalidateQueries({
        queryKey: firmaKeys.all,
        refetchType: "all",
      });
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
      // "all": refetchOnMount is off, so the cached firma page would keep the old
      // komentar and write it back on save.
      queryClient.invalidateQueries({
        queryKey: firmaKeys.all,
        refetchType: "all",
      });
    },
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
      prijava: PrijavaZodType;
    }) => createPrijava(seminarId, prijava),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: seminarKeys.all });
    },
  });
}

export function useGenerateSertifikatiMutation() {
  return useMutation({
    mutationFn: (sertifikati: SertifikatType[]) =>
      generateSertifikatPdfBatch(sertifikati),
    onError: (error) => console.error("Error generating certificates:", error),
  });
}
