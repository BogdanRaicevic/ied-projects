import type {
  DelatnostFromDBType,
  DelatnostType,
  DelatnostUpdateType,
} from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllDelatnosti = async (): Promise<DelatnostFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/delatnost`);
  return response.data;
};

export const createDelatnost = async (
  data: DelatnostType,
): Promise<DelatnostFromDBType> => {
  const response = await axiosInstanceWithAuth.post(`/api/delatnost`, data);
  return response.data;
};

export const renameDelatnost = async ({
  id,
  data,
}: {
  id: string;
  data: DelatnostUpdateType;
}): Promise<DelatnostFromDBType> => {
  const response = await axiosInstanceWithAuth.put(
    `/api/delatnost/${id}`,
    data,
  );
  return response.data;
};

// No zamenaId: firme and saved pretrage fall back to DELATNOST_FALLBACK.
export const deleteDelatnost = async ({
  id,
  zamenaId,
}: {
  id: string;
  zamenaId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/delatnost/${id}`, {
    params: { zamenaId },
  });
};
