import axios from "axios";
import type {
  FirmaSeminarSearchParams,
  PrijavaZodType,
  SeminarFormType,
  SeminarQueryParams,
  SeminarZodType,
  UpdateSeminarType,
} from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const createSeminar = async (seminarData: SeminarFormType) => {
  const response = await axiosInstanceWithAuth.post(
    `/api/seminari/create`,
    seminarData,
  );

  return response.data;
};

export const updateSeminar = async (id: string, changes: UpdateSeminarType) => {
  const response = await axiosInstanceWithAuth.post(
    `/api/seminari/update/${id}`,
    changes,
  );

  return response.data;
};

export const fetchAllSeminari = async (): Promise<
  { _id: string; naziv: string; datumi?: string[] }[]
> => {
  const response = await axiosInstanceWithAuth.get(
    `/api/seminari/all-seminars`,
  );
  return response.data;
};

export const fetchSeminari = async (
  pageSize: number,
  pageIndex: number,
  queryParameters: SeminarQueryParams,
) => {
  const body = {
    pageSize,
    pageIndex,
    ...queryParameters,
  };

  const response: {
    data: {
      seminari: SeminarZodType[];
      totalPages: number;
      totalDocuments: number;
    };
  } = await axiosInstanceWithAuth.post(`/api/seminari/search`, body);

  return response.data;
};

export const fetchSeminarById = async (id: string) => {
  const response = await axiosInstanceWithAuth.get(`/api/seminari/${id}`);

  return response.data;
};

export const createPrijava = async (
  seminar_id: string,
  prijava: PrijavaZodType,
) => {
  const payload = {
    ...prijava,
  };
  try {
    const response = await axiosInstanceWithAuth.post(
      `/api/seminari/create-prijava/${seminar_id}`,
      payload,
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      throw new Error("Zaposleni je već prijavljen na seminar", {
        cause: "duplicate",
      });
    }
    throw error;
  }
};

export const setNoShow = async (
  zaposleni_id: string,
  seminar_id: string,
  noShow: boolean,
) => {
  const response = await axiosInstanceWithAuth.put(
    `/api/seminari/no-show/${seminar_id}/${zaposleni_id}`,
    { noShow },
  );

  return response.data;
};

export const transferPrijava = async (
  zaposleni_id: string,
  from_id: string,
  to_id: string,
  prisustvo: PrijavaZodType["prisustvo"],
) => {
  const response = await axiosInstanceWithAuth.post(
    `/api/seminari/transfer-prijava/${from_id}/${zaposleni_id}`,
    { seminar_id: to_id, prisustvo },
  );

  return response.data;
};

export const deletePrijava = async (
  zaposleni_id: string,
  seminar_id: string,
) => {
  const response = await axiosInstanceWithAuth.delete(
    `/api/seminari/delete-prijava/${seminar_id}/${zaposleni_id}`,
  );

  return response.data;
};

export const deleteSeminar = async (id: string) => {
  const response = await axiosInstanceWithAuth.delete(
    `/api/seminari/delete/${id}`,
  );

  return response.data;
};

export const fetchFirmaSeminari = async (
  pageSize: number,
  pageIndex: number,
  queryParameters: FirmaSeminarSearchParams,
) => {
  const body = {
    pageSize,
    pageIndex,
    queryParameters,
  };

  const response = await axiosInstanceWithAuth.post(
    `/api/seminari/firma-seminari`,
    body,
  );

  return response.data;
};
