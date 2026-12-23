import {
  MAILING_STATUS,
  type MailingStatus,
  NEGACIJA,
  type NegacijaType,
  type ParametriPretrage,
} from "ied-shared";
import { type QueryFilter, Types } from "mongoose";
import type { FirmaType } from "../models/firma.model";
import { Seminar } from "../models/seminar.model";
import type { Zaposleni } from "../models/zaposleni.model";
import { contains, searchPattern } from "../utils/utils";

// Statuses to filter by, or undefined when none or all are selected.
const mailingStatusFilter = (selected?: MailingStatus[]) =>
  selected?.length &&
  new Set(selected).size < Object.keys(MAILING_STATUS).length
    ? selected
    : undefined;

const toObjectIds = (ids: string[]) => ids.map((id) => new Types.ObjectId(id));

// "In any of the values", or "in none of them" when staff negate that filter.
const includedOrNegated = <T>(
  values: T[],
  { negacije }: ParametriPretrage,
  negacija: NegacijaType,
) => (negacije?.includes(negacija) ? { $nin: values } : { $in: values });

const NO_EMAIL = [null, ""];
const HAS_EMAIL = { e_mail: { $nin: NO_EMAIL } };

const hasStatusOrNoEmail = (statusi: MailingStatus[]) => ({
  $or: [{ mailing_status: { $in: statusi } }, { e_mail: { $in: NO_EMAIL } }],
});

// A status filter only judges contacts that have an email: it never hides a
// firma without its own email, nor one whose zaposleni (those matching the
// other zaposleni filters) have none.
// `forExport` also drops firme with no email anywhere (nothing to send to).
export const createFirmaQuery = async (
  params: ParametriPretrage,
  { forExport = false } = {},
) => {
  const query: QueryFilter<FirmaType> = {};
  const and: QueryFilter<FirmaType>[] = [];

  if (params.imeFirme) query.naziv_firme = contains(params.imeFirme);
  if (params.pib) query.PIB = contains(params.pib);
  if (params.email) query.e_mail = contains(params.email);
  if (params.jbkjs) query.jbkjs = contains(params.jbkjs);
  if (params.maticniBroj) query.maticni_broj = contains(params.maticniBroj);
  if (params.komentar) {
    query.komentar = {
      $regex: searchPattern(params.komentar).replace(/\s+/g, "\\s*"),
      $options: "i",
    };
  }

  // Ids are cast by hand: the export runs this query in an aggregation, where
  // Mongoose casts nothing.
  if (params.delatnosti?.length) {
    const ids = toObjectIds(params.delatnosti);
    query.delatnost = includedOrNegated(ids, params, NEGACIJA.delatnost);
  }
  if (params.mesta?.length) {
    const ids = toObjectIds(params.mesta);
    query.mesto = includedOrNegated(ids, params, NEGACIJA.mesto);
  }
  if (params.tipoviFirme?.length) {
    const ids = toObjectIds(params.tipoviFirme);
    query.tip_firme = includedOrNegated(ids, params, NEGACIJA.tipFirme);
  }
  if (params.velicineFirme?.length) {
    query.velicina_firme = { $in: params.velicineFirme };
  }
  if (params.stanjaFirme?.length) {
    query.stanje_firme = { $in: params.stanjaFirme };
  }

  if (params.seminari?.length) {
    const ids = await Seminar.distinct("prijave.firma_id", {
      _id: { $in: params.seminari },
    });
    and.push({ _id: includedOrNegated(ids, params, NEGACIJA.seminar) });
  }
  if (params.tipoviSeminara?.length) {
    const ids = await Seminar.distinct("prijave.firma_id", {
      tipSeminara: { $in: params.tipoviSeminara },
    });
    and.push({ _id: includedOrNegated(ids, params, NEGACIJA.tipSeminara) });
  }

  const firmaStatusi = mailingStatusFilter(params.firmaMailingStatus);
  if (firmaStatusi) and.push(hasStatusOrNoEmail(firmaStatusi));

  // ____ ZAPOSLENI FILTERS ____
  const zaposleniQuery = createZaposleniQuery(params);
  if (Object.keys(zaposleniQuery).length > 0) {
    and.push({ zaposleni: { $elemMatch: zaposleniQuery } });
  }

  const zaposleniStatusi = mailingStatusFilter(params.zaposleniMailingStatus);
  if (zaposleniStatusi) {
    const withEmail = [zaposleniQuery, HAS_EMAIL];
    and.push({
      $or: [
        {
          zaposleni: {
            $elemMatch: {
              $and: [
                ...withEmail,
                { mailing_status: { $in: zaposleniStatusi } },
              ],
            },
          },
        },
        // Exempt: no zaposleni matching the other filters has an email.
        { zaposleni: { $not: { $elemMatch: { $and: withEmail } } } },
      ],
    });
  }

  if (forExport) {
    and.push({
      $or: [HAS_EMAIL, { zaposleni: { $elemMatch: HAS_EMAIL } }],
    });
  }

  if (and.length) query.$and = and;
  return query;
};

const createZaposleniQuery = (params: ParametriPretrage) => {
  const zaposleniQuery: QueryFilter<Zaposleni> = {};

  if (params.radnaMesta?.length) {
    const ids = toObjectIds(params.radnaMesta);
    zaposleniQuery.radno_mesto = includedOrNegated(
      ids,
      params,
      NEGACIJA.radnoMesto,
    );
  }

  const words = params.imePrezime?.split(/\s+/).filter(Boolean);
  if (words?.length) {
    zaposleniQuery.$and = words.map((word) => {
      const startsWord = {
        $regex: `(^|[\\s-])${searchPattern(word)}`,
        $options: "i",
      };
      return { $or: [{ ime: startsWord }, { prezime: startsWord }] };
    });
  }

  if (params.emailZaposlenog) {
    zaposleniQuery.e_mail = contains(params.emailZaposlenog);
  }

  return zaposleniQuery;
};

// Which zaposleni of the matching firme go into the export.
export const createZaposleniExportQuery = async (
  params: ParametriPretrage,
): Promise<QueryFilter<Zaposleni>> => {
  const filters = [createZaposleniQuery(params)];

  const statusi = mailingStatusFilter(params.zaposleniMailingStatus);
  if (statusi) filters.push(hasStatusOrNoEmail(statusi));

  if (params.seminari?.length && !params.negacije?.includes(NEGACIJA.seminar)) {
    const ids = await Seminar.distinct("prijave.zaposleni_id", {
      _id: { $in: params.seminari },
    });
    filters.push({ _id: { $in: ids } });
  }

  return { $and: filters };
};
