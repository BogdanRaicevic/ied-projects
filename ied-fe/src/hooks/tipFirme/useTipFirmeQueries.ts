import { useQuery } from "@tanstack/react-query";
import { fetchAllTipoviFirme } from "../../api/tip_firme.api";
import { tipFirmeKeys } from "../queryKeys";

export const useGetTipoviFirme = () => {
  return useQuery({
    queryKey: tipFirmeKeys.all,
    queryFn: fetchAllTipoviFirme,
  });
};
