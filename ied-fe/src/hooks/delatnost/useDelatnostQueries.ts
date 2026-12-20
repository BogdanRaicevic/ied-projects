import { useQuery } from "@tanstack/react-query";
import { fetchAllDelatnosti } from "../../api/delatnosti.api";
import { delatnostKeys } from "../queryKeys";

export const useGetDelatnosti = () => {
  return useQuery({
    queryKey: delatnostKeys.all,
    queryFn: fetchAllDelatnosti,
  });
};
