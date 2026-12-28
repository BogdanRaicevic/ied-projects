import type { BrendType } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const fetchAllBrendovi = async (): Promise<BrendType[]> => {
  const response =
    await axiosInstanceWithAuth.get<BrendType[]>("/api/brendovi");
  return response.data;
};
