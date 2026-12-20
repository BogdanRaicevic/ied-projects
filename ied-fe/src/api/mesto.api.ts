import type { MestoFromDBType, MestoType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllMesta = async (): Promise<MestoFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/mesto`);
  return response.data;
};

export const createMesto = async (
  data: MestoType,
): Promise<MestoFromDBType> => {
  const response = await axiosInstanceWithAuth.post(`/api/mesto`, data);
  return response.data;
};

export const updateMesto = async ({
  id,
  data,
}: {
  id: string;
  data: MestoType;
}): Promise<MestoFromDBType> => {
  const response = await axiosInstanceWithAuth.put(`/api/mesto/${id}`, data);
  return response.data;
};

// No zamenaId: firme lose the mesto and saved pretrage drop it.
export const deleteMesto = async ({
  id,
  zamenaId,
}: {
  id: string;
  zamenaId?: string;
}) => {
  await axiosInstanceWithAuth.delete(`/api/mesto/${id}`, {
    params: { zamenaId },
  });
};
