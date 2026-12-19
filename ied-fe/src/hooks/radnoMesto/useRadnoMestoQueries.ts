import { useQuery } from "@tanstack/react-query";
import { fetchAllRadnaMesta } from "../../api/radno_mesto.api";
import { radnoMestoKeys } from "../queryKeys";

export const useGetRadnaMesta = () => {
  return useQuery({
    queryKey: radnoMestoKeys.all,
    queryFn: () => fetchAllRadnaMesta(),
  });
};
