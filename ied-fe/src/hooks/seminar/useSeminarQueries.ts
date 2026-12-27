import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type {
  FirmaSeminarResult,
  FirmaSeminarSearchParams,
  SeminarQueryParams,
  SeminarSearchResults,
} from "ied-shared";
import {
  fetchAllSeminari,
  fetchFirmaSeminari,
  fetchSeminarById,
  fetchSeminari,
} from "../../api/seminari.api";
import { seminarKeys } from "../queryKeys";

// Fetched once per tab, then again only after a seminar is added, edited or deleted.
export const useGetAllSeminari = () =>
  useQuery({
    queryKey: seminarKeys.options,
    queryFn: fetchAllSeminari,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnMount: true,
  });

export const useGetSeminar = (id: string) =>
  useQuery({
    queryKey: seminarKeys.detail(id),
    queryFn: () => fetchSeminarById(id),
  });

export function useSearchSeminari(params: {
  pageSize: number;
  pageIndex: number;
  queryParameters: SeminarQueryParams;
}): UseQueryResult<SeminarSearchResults> {
  const { pageSize, pageIndex, queryParameters } = params;

  return useQuery({
    queryKey: seminarKeys.search({ pageSize, pageIndex, queryParameters }),
    queryFn: () => fetchSeminari(pageSize, pageIndex, queryParameters),
  });
}

export function useSearchFirmaSeminari(params: {
  pageSize: number;
  pageIndex: number;
  queryParameters: FirmaSeminarSearchParams;
}): UseQueryResult<FirmaSeminarResult> {
  const { pageSize, pageIndex, queryParameters } = params;

  return useQuery({
    queryKey: seminarKeys.firmaSeminari({
      pageSize,
      pageIndex,
      queryParameters,
    }),
    queryFn: () => fetchFirmaSeminari(pageSize, pageIndex, queryParameters),
  });
}
