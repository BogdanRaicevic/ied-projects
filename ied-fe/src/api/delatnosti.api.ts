import type { DelatnostFromDBType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllDelatnosti = async (): Promise<DelatnostFromDBType[]> => {
  const response = await axiosInstanceWithAuth.get(`/api/delatnost`);
  return response.data;
};
