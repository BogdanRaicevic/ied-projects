import type { PretrageRacunaType } from "ied-shared";
import type { QueryFilter } from "mongoose";
import type { RacunBaseType } from "../models/racun.model";
import { contains, toDateRangeFilter } from "../utils/utils";

export function createRacunQuery(
  params: PretrageRacunaType,
): QueryFilter<RacunBaseType> {
  const query: QueryFilter<RacunBaseType> = {};

  if (params?.pozivNaBroj) {
    query.pozivNaBroj = contains(params.pozivNaBroj);
  }

  if (
    params?.tipRacuna &&
    Array.isArray(params.tipRacuna) &&
    params.tipRacuna.length > 0
  ) {
    query.tipRacuna = { $in: params.tipRacuna }; // Match any of the values
  }

  const dateRange = toDateRangeFilter(params?.datumOd, params?.datumDo);
  if (dateRange) {
    query.created_at = dateRange;
  }

  if (params?.izdavacRacuna && params.izdavacRacuna.length > 0) {
    query.izdavacRacuna = { $in: params.izdavacRacuna }; // Case-insensitive partial match
  }

  if (params?.imeFirme && params.imeFirme.length > 0) {
    query["primalacRacuna.naziv"] = contains(params.imeFirme);
  }

  if (params?.pibFirme) {
    query["primalacRacuna.pib"] = contains(params.pibFirme);
  }

  if (params?.nazivSeminara) {
    query["seminar.naziv"] = contains(params.nazivSeminara);
  }
  return query;
}
