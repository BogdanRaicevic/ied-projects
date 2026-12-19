import type { RadnoMestoFromDBType, RadnoMestoType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllRadnaMestaNames = async () => {
  const response = await axiosInstanceWithAuth.get(
    `/api/radna-mesta/all-names`,
  );
  return response.data;
};

export const fetchAllRadnaMesta = async (): Promise<RadnoMestoFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/radna-mesta/all`);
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
  data: RadnoMestoType;
}): Promise<RadnoMestoFromDBType> => {
  const response = await axiosInstanceWithAuth.put(
    `/api/radna-mesta/${id}`,
    data,
  );
  return response.data;
};

// No radnoMestoId: records fall back to RADNO_MESTO_FALLBACK.
export const deleteRadnoMesto = async ({
  id,
  radnoMestoId,
}: {
  id: string;
  radnoMestoId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/radna-mesta/${id}`, {
    params: { radnoMestoId },
  });
};
