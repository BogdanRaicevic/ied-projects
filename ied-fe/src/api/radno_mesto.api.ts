import type {
  RadnoMestoFromDBType,
  RadnoMestoType,
  RadnoMestoUpdateType,
} from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllRadnaMesta = async (): Promise<RadnoMestoFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/radna-mesta`);
  return response.data;
};

export const createRadnoMesto = async (
  data: RadnoMestoType,
): Promise<RadnoMestoFromDBType> => {
  const response = await axiosInstanceWithAuth.post(`/api/radna-mesta`, data);
  return response.data;
};

export const renameRadnoMesto = async ({
  id,
  data,
}: {
  id: string;
  data: RadnoMestoUpdateType;
}): Promise<RadnoMestoFromDBType> => {
  const response = await axiosInstanceWithAuth.put(
    `/api/radna-mesta/${id}`,
    data,
  );
  return response.data;
};

// No zamenaId: records fall back to RADNO_MESTO_FALLBACK.
export const deleteRadnoMesto = async ({
  id,
  zamenaId,
}: {
  id: string;
  zamenaId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/radna-mesta/${id}`, {
    params: { zamenaId },
  });
};
