import { useQuery } from "@tanstack/react-query";
import type { MestoFromDBType } from "ied-shared";
import { fetchAllMesta } from "../../api/mesto.api";
import { mestoKeys } from "../queryKeys";

export const useGetMesta = () => {
  return useQuery<MestoFromDBType[], Error>({
    queryKey: mestoKeys.all,
    queryFn: () => fetchAllMesta(),
  });
};
