import {
  MAILING_STATUS,
  type MailingStatus,
  NEGACIJA,
  type ParametriPretrage,
} from "ied-shared";
import { type QueryFilter, Types } from "mongoose";
import type { FirmaType } from "../models/firma.model";
import { Seminar, type SeminarType } from "../models/seminar.model";
import type { Zaposleni } from "../models/zaposleni.model";
import { escapeRegex } from "../utils/utils";

// Statuses to filter by, or undefined when none or all are selected.
const mailingStatusFilter = (selected?: MailingStatus[]) =>
  selected?.length &&
  new Set(selected).size < Object.keys(MAILING_STATUS).length
    ? selected
    : undefined;

const toObjectIds = (ids: string[]) => ids.map((id) => new Types.ObjectId(id));

const NO_EMAIL = [null, ""];
const HAS_EMAIL = { e_mail: { $nin: NO_EMAIL } };

// A status filter only judges contacts that have an email: it never hides a
// firma without its own email, nor one whose zaposleni (those matching the
// other zaposleni filters) have none.
// `forExport` also drops firme with no email anywhere (nothing to send to).
export const createFirmaQuery = async (
  params: ParametriPretrage,
  { forExport = false } = {},
) => {
  const query: QueryFilter<FirmaType> = {};

  const negations = params?.negacije || [];
  const negateTipFirme = negations.includes(NEGACIJA.tipFirme);
  const negateDelatnost = negations.includes(NEGACIJA.delatnost);
  const negateMesto = negations.includes(NEGACIJA.mesto);
  const negateSeminar = negations.includes(NEGACIJA.seminar);
  const negateTipSeminara = negations.includes(NEGACIJA.tipSeminara);

  if (params?.imeFirme && params.imeFirme.length > 0) {
    query.naziv_firme = { $regex: escapeRegex(params.imeFirme), $options: "i" }; // Case-insensitive partial match
  }

  if (params?.pib && params.pib.length > 0) {
    query.PIB = { $regex: escapeRegex(params.pib), $options: "i" }; // Case-insensitive partial match
  }

  if (params?.email && params.email.length > 0) {
    query.e_mail = { $regex: escapeRegex(params.email), $options: "i" }; // Case-insensitive partial match
  }

  if (Array.isArray(params?.delatnosti) && params.delatnosti.length > 0) {
    const delatnostiIds = toObjectIds(params.delatnosti);
    if (negateDelatnost) {
      query.delatnost = { $nin: delatnostiIds };
    } else {
      query.delatnost = { $in: delatnostiIds };
    }
  }

  if (Array.isArray(params?.mesta) && params.mesta.length > 0) {
    const mestaIds = toObjectIds(params.mesta);
    if (negateMesto) {
      query.mesto = { $nin: mestaIds };
    } else {
      query.mesto = { $in: mestaIds };
    }
  }

  if (Array.isArray(params?.tipoviFirme) && params.tipoviFirme.length > 0) {
    const tipoviFirmeIds = toObjectIds(params.tipoviFirme);
    if (negateTipFirme) {
      query.tip_firme = { $nin: tipoviFirmeIds };
    } else {
      query.tip_firme = { $in: tipoviFirmeIds };
    }
  }

  if (Array.isArray(params?.velicineFirme) && params.velicineFirme.length > 0) {
    query.velicina_firme = { $in: params.velicineFirme };
  }

  if (Array.isArray(params?.stanjaFirme) && params.stanjaFirme.length > 0) {
    query.stanje_firme = { $in: params.stanjaFirme };
  }

  if (params?.jbkjs && params.jbkjs.length > 0) {
    query.jbkjs = { $regex: escapeRegex(params.jbkjs), $options: "i" };
  }

  if (params?.maticniBroj && params.maticniBroj.length > 0) {
    query.maticni_broj = {
      $regex: escapeRegex(params.maticniBroj),
      $options: "i",
    };
  }

  if (params?.komentar && params.komentar.length > 0) {
    query.komentar = {
      $regex: escapeRegex(params.komentar).replace(/\s+/g, "\\s*"),
      $options: "i",
    };
  }

  query.$and = query.$and || [];
  if (Array.isArray(params?.seminari) && params.seminari.length > 0) {
    const seminarIds = params.seminari.map((s) => s);
    const ids = await Seminar.distinct("prijave.firma_id", {
      _id: { $in: seminarIds },
    });

    if (negateSeminar) {
      query.$and.push({ _id: { $nin: ids } });
    } else {
      query.$and.push({ _id: { $in: ids } });
    }
  }

  if (
    Array.isArray(params?.tipoviSeminara) &&
    params.tipoviSeminara.length > 0
  ) {
    const seminarFilter: QueryFilter<SeminarType> = {
      tipSeminara: { $in: params.tipoviSeminara },
    };
    const ids = await Seminar.distinct("prijave.firma_id", seminarFilter);
    if (negateTipSeminara) {
      query.$and.push({ _id: { $nin: ids } });
    } else {
      query.$and.push({ _id: { $in: ids } });
    }
  }

  const firmaStatusi = mailingStatusFilter(params?.firmaMailingStatus);
  if (firmaStatusi) {
    query.$and.push({
      $or: [
        { mailing_status: { $in: firmaStatusi } },
        { e_mail: { $in: NO_EMAIL } },
      ],
    });
  }

  // ____ ZAPOSLENI FILTERS ____
  const zaposleniQuery = createZaposleniQuery(params);
  if (Object.keys(zaposleniQuery).length > 0) {
    query.$and.push({ zaposleni: { $elemMatch: zaposleniQuery } });
  }

  const zaposleniStatusi = mailingStatusFilter(params?.zaposleniMailingStatus);
  if (zaposleniStatusi) {
    const withEmail = [zaposleniQuery, HAS_EMAIL];
    query.$and.push({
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
    query.$and.push({
      $or: [HAS_EMAIL, { zaposleni: { $elemMatch: HAS_EMAIL } }],
    });
  }

  if (query.$and.length === 0) {
    delete query.$and;
  }

  return query;
};

const DIACRITICS: Record<string, string> = {
  c: "[cčć]",
  s: "[sš]",
  z: "[zž]",
  d: "[dđ]",
};

// A typed plain letter also finds its Serbian forms; a typed "ć" finds only "ć".
const matchDiacritics = (value: string) =>
  escapeRegex(value).replace(
    /[cszd]/gi,
    (letter) => DIACRITICS[letter.toLowerCase()] ?? letter,
  );

const createZaposleniQuery = (params: ParametriPretrage) => {
  const zaposleniQuery: QueryFilter<Zaposleni> = {};

  if (Array.isArray(params.radnaMesta) && params.radnaMesta.length > 0) {
    const radnaMestaIds = toObjectIds(params.radnaMesta);
    if (params.negacije?.includes(NEGACIJA.radnoMesto)) {
      zaposleniQuery.radno_mesto = { $nin: radnaMestaIds };
    } else {
      zaposleniQuery.radno_mesto = { $in: radnaMestaIds };
    }
  }

  const words = params.imePrezime?.split(/\s+/).filter(Boolean);
  if (words?.length) {
    zaposleniQuery.$and = words.map((word) => {
      const startsWord = {
        $regex: `(^|[\\s-])${matchDiacritics(word)}`,
        $options: "i",
      };
      return { $or: [{ ime: startsWord }, { prezime: startsWord }] };
    });
  }

  if (params.emailZaposlenog && params.emailZaposlenog.length > 0) {
    zaposleniQuery.e_mail = {
      $regex: escapeRegex(params.emailZaposlenog),
      $options: "i",
    };
  }

  return zaposleniQuery;
};

// Which zaposleni of the matching firme go into the export.
export const createZaposleniExportQuery = async (
  params: ParametriPretrage,
): Promise<QueryFilter<Zaposleni>> => {
  const filters = [createZaposleniQuery(params)];

  const statusi = mailingStatusFilter(params.zaposleniMailingStatus);
  if (statusi) {
    filters.push({
      $or: [
        { mailing_status: { $in: statusi } },
        { e_mail: { $in: NO_EMAIL } },
      ],
    });
  }

  if (params.seminari?.length && !params.negacije?.includes(NEGACIJA.seminar)) {
    const ids = await Seminar.distinct("prijave.zaposleni_id", {
      _id: { $in: params.seminari },
    });
    filters.push({ _id: { $in: ids } });
  }

  return { $and: filters };
};
