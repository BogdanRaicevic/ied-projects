import { BEZ_BRENDA, type SeminarQueryParams } from "ied-shared";
import type { QueryFilter } from "mongoose";
import type { SeminarType } from "../models/seminar.model";
import { contains, toDateRangeFilter } from "../utils/utils";

export function createSeminarQuery(
  params: SeminarQueryParams,
): QueryFilter<SeminarType> {
  const query: QueryFilter<SeminarType> = {};

  if (params?.naziv && params.naziv.length > 0) {
    query.naziv = contains(params.naziv);
  }

  if (params?.lokacija && params.lokacija.length > 0) {
    query.lokacija = contains(params.lokacija);
  }

  if (params?.predavac && params.predavac.length > 0) {
    query.predavac = contains(params.predavac);
  }

  const dateRange = toDateRangeFilter(params?.datumOd, params?.datumDo);
  if (dateRange) {
    // Match if any date in datumi falls within the range
    query.datumi = { $elemMatch: dateRange };
  }

  if (params?.tipSeminara && params.tipSeminara.length > 0) {
    query.tipSeminara = { $in: params.tipSeminara };
  }

  if (params?.brend) {
    // null also matches a missing field
    query.brend = params.brend === BEZ_BRENDA ? null : params.brend;
  }

  return query;
}
