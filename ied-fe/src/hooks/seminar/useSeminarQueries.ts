import {
  keepPreviousData,
  type UseQueryResult,
  useQuery,
} from "@tanstack/react-query";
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

export const useGetAllSeminari = () =>
  useQuery({
    queryKey: seminarKeys.options,
    queryFn: fetchAllSeminari,
  });

export const useGetSeminar = (id = "") =>
  useQuery({
    queryKey: seminarKeys.detail(id),
    queryFn: () => fetchSeminarById(id),
    enabled: !!id, // no id: the page creates a new seminar, there is nothing to load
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
    placeholderData: keepPreviousData,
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
    placeholderData: keepPreviousData,
  });
}
