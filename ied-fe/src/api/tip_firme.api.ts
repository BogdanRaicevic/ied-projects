import type { TipFirmeFromDBType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllTipoviFirme = async (): Promise<TipFirmeFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/tip-firme`);
  return response.data;
};
