import type { TipSeminara, TipSeminaraFromDB } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllTipoviSeminara = async (): Promise<
  TipSeminaraFromDB[]
> => {
  const response = await axiosInstanceWithAuth.get(
    `/api/tip-seminara/all-tip-seminara`,
  );
  return response.data;
};

export const createTipSeminara = async (
  data: TipSeminara,
): Promise<TipSeminaraFromDB> => {
  const response = await axiosInstanceWithAuth.post(`/api/tip-seminara`, data);
  return response.data;
};

export const renameTipSeminara = async ({
  id,
  data,
}: {
  id: string;
  data: TipSeminara;
}): Promise<TipSeminaraFromDB> => {
  const response = await axiosInstanceWithAuth.put(
    `/api/tip-seminara/${id}`,
    data,
  );
  return response.data;
};

// No zamenaId: seminari and saved pretrage fall back to TIP_SEMINARA_FALLBACK.
export const deleteTipSeminara = async ({
  id,
  zamenaId,
}: {
  id: string;
  zamenaId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/tip-seminara/${id}`, {
    params: { zamenaId },
  });
};
