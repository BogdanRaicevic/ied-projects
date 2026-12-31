import { useQuery } from "@tanstack/react-query";
import type { Brend } from "ied-shared";
import { fetchAllBrendovi } from "../api/brend.api";
import { fetchAllDelatnosti } from "../api/delatnosti.api";
import { fetchAllStanjaFirme } from "../api/stanja_firme.api";
import { fetchAllTipoviFirme } from "../api/tip_firme.api";
import { fetchAllVelicineFirme } from "../api/velicina_firme.api";
import {
  brendKeys,
  delatnostKeys,
  stanjeFirmeKeys,
  tipFirmeKeys,
  velicinaFirmeKeys,
} from "./queryKeys";

// staleTime: no screen edits velicine, stanja and brendovi.
export function useFetchPretragaData() {
  const { data: delatnosti } = useQuery({
    queryKey: delatnostKeys.all,
    queryFn: fetchAllDelatnosti,
  });

  const { data: tipoviFirme } = useQuery({
    queryKey: tipFirmeKeys.all,
    queryFn: fetchAllTipoviFirme,
  });

  const { data: velicineFirme } = useQuery({
    queryKey: velicinaFirmeKeys.all,
    queryFn: fetchAllVelicineFirme,
    staleTime: Infinity,
  });

  const { data: stanjaFirme } = useQuery({
    queryKey: stanjeFirmeKeys.all,
    queryFn: fetchAllStanjaFirme,
    staleTime: Infinity,
  });

  return {
    delatnosti,
    tipoviFirme,
    velicineFirme,
    stanjaFirme,
  };
}

export const useFetchBrendovi = () => {
  return useQuery({
    queryKey: brendKeys.all,
    queryFn: fetchAllBrendovi,
    staleTime: Infinity,
  });
};

export const useBrend = (sifra: Brend | undefined) =>
  useFetchBrendovi().data?.find((brend) => brend.sifra === sifra);
