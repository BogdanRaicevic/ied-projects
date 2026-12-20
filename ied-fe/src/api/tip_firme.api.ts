import type { TipFirmeFromDBType, TipFirmeType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllTipoviFirme = async (): Promise<TipFirmeFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/tip-firme`);
  return response.data;
};

export const createTipFirme = async (
  data: TipFirmeType,
): Promise<TipFirmeFromDBType> => {
  const response = await axiosInstanceWithAuth.post(`/api/tip-firme`, data);
  return response.data;
};

export const renameTipFirme = async ({
  id,
  data,
}: {
  id: string;
  data: TipFirmeType;
}): Promise<TipFirmeFromDBType> => {
  const response = await axiosInstanceWithAuth.put(
    `/api/tip-firme/${id}`,
    data,
  );
  return response.data;
};

// No zamenaId: firme and saved pretrage fall back to TIP_FIRME_FALLBACK.
export const deleteTipFirme = async ({
  id,
  zamenaId,
}: {
  id: string;
  zamenaId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/tip-firme/${id}`, {
    params: { zamenaId },
  });
};
