import * as Sentry from "@sentry/node";
import type {
  CreatePrijavaType,
  ExtendedSearchSeminarType,
  FirmaSeminarSearchParams,
  SeminarFormType,
  UpdateSeminarType,
} from "ied-shared";
import { type PipelineStage, type QueryFilter, Types } from "mongoose";
import { Firma } from "../models/firma.model";
import {
  type PrijavaType,
  Seminar,
  type SeminarType,
} from "./../models/seminar.model";
import { createFirmaQuery } from "../queryBuilders/firmaQueryBuilder";
import { createSeminarQuery } from "../queryBuilders/seminariQueryBuilder";
import { ExpectedError } from "../utils/expectedError";
import { contains, escapeRegex, toDateRangeFilter } from "../utils/utils";
import { appendKomentar, removeFromKomentar } from "./komentar.service";
import { resolveTipSeminaraId } from "./tip_seminara.service";

const seminarNotFound = () => new ExpectedError(404, "Seminar nije pronađen.");
const prijavaNotFound = () => new ExpectedError(404, "Prijava nije pronađena.");
const prijavaChanged = () =>
  new ExpectedError(
    409,
    "Prijava se u međuvremenu promenila. Osvežite stranicu.",
  );

export const createSeminar = async (
  seminarData: SeminarFormType,
): Promise<SeminarType> => {
  const seminar = await Seminar.create({
    ...seminarData,
    tipSeminara: await resolveTipSeminaraId(seminarData.tipSeminara),
  });
  return seminar.toObject();
};

export const updateSeminar = async (
  id: string,
  changes: UpdateSeminarType,
): Promise<SeminarType> => {
  // A cleared or deleted tip is saved as "nema".
  if (changes.tipSeminara !== undefined) {
    changes.tipSeminara = await resolveTipSeminaraId(changes.tipSeminara);
  }

  return await Seminar.findByIdAndUpdate(id, changes, {
    returnDocument: "after",
  })
    .orFail(seminarNotFound)
    .lean();
};

export const searchSeminars = async (qq: ExtendedSearchSeminarType) => {
  const { pageIndex = 0, pageSize = 50, ...filters } = qq;

  const skip = pageIndex * pageSize;
  const mongoQuery = createSeminarQuery(filters);

  const totalDocuments = await Seminar.countDocuments(mongoQuery);

  const seminari = await Seminar.find(mongoQuery, { zaposleni: 0 })
    .sort({ datumi: -1, _id: 1 })
    .skip(skip)
    .limit(pageSize)
    .lean();

  return {
    seminari,
    totalDocuments,
    totalPages: Math.ceil(totalDocuments / pageSize),
  };
};

export const getSeminarById = async (id: string) => {
  return await Seminar.findById(id).orFail(seminarNotFound).lean();
};

export const getAllSeminars = async () => {
  return await Seminar.find({}, { naziv: 1, datumi: 1 })
    .sort({ datumi: -1 })
    .lean();
};

// A copy, so the prijava stays readable after the person or the firma is deleted.
const copyContact = async (zaposleni_id: string) => {
  const firma = await Firma.findOne(
    { "zaposleni._id": zaposleni_id },
    { naziv_firme: 1, e_mail: 1, telefon: 1, "zaposleni.$": 1 },
  ).lean();
  const zaposleni = firma?.zaposleni[0];
  if (!firma || !zaposleni) {
    throw new ExpectedError(404, "Zaposleni nije pronađen.");
  }

  return {
    firma_id: firma._id,
    firma_naziv: firma.naziv_firme,
    firma_email: firma.e_mail,
    firma_telefon: firma.telefon,
    zaposleni_id: zaposleni._id,
    zaposleni_ime: zaposleni.ime,
    zaposleni_prezime: zaposleni.prezime,
    zaposleni_email: zaposleni.e_mail,
    zaposleni_telefon: zaposleni.telefon,
  };
};

const insertPrijava = async (seminar_id: string, prijava: PrijavaType) => {
  if (!(await Seminar.exists({ _id: seminar_id }))) {
    throw seminarNotFound();
  }

  // The seminar exists, so no match means the person is already registered.
  return await Seminar.findOneAndUpdate(
    {
      _id: seminar_id,
      "prijave.zaposleni_id": { $ne: prijava.zaposleni_id },
    },
    { $push: { prijave: prijava } },
    { returnDocument: "after" },
  )
    .orFail(
      () => new ExpectedError(409, "Osoba je već prijavljena na taj seminar."),
    )
    .lean();
};

export const createPrijava = async (
  seminar_id: string,
  { zaposleni_id, ...rest }: CreatePrijavaType,
) => {
  const prijava = { ...rest, ...(await copyContact(zaposleni_id)) };
  const seminar = await insertPrijava(seminar_id, prijava);
  // The prijava is saved by now, so a failed comment must not report it as failed.
  await addPrijavaComment(prijava, seminar.naziv).catch((error) =>
    Sentry.captureException(error),
  );
  return seminar;
};

export const setNoShow = async (
  seminar_id: string,
  zaposleni_id: string,
  noShow: boolean,
) =>
  Seminar.findOneAndUpdate(
    {
      _id: seminar_id,
      prijave: { $elemMatch: { zaposleni_id, transferredTo: null } },
    },
    { $set: { "prijave.$.noShow": noShow } },
    { returnDocument: "after" },
  )
    .orFail(prijavaNotFound)
    .lean();

const transferOf = ({ _id, naziv, datumi }: SeminarType) => ({
  seminar_id: _id,
  naziv,
  firstDateOfSeminar: datumi?.[0],
});

export const transferPrijava = async (
  from_id: string,
  zaposleni_id: string,
  to_id: string,
  prisustvo: PrijavaType["prisustvo"],
) => {
  const from = await Seminar.findById(from_id).lean();
  const prijava = from?.prijave.find(
    (p) => p.zaposleni_id.toString() === zaposleni_id,
  );
  if (!from || !prijava?.noShow || prijava.transferredTo) {
    throw prijavaChanged();
  }

  const newPrijava = {
    ...(await copyContact(zaposleni_id)),
    // Without komercijalista, or the sale is counted for them twice.
    vrsta_prijave: prijava.vrsta_prijave,
    prisustvo,
    transferredFrom: transferOf(from),
  };
  const to = await insertPrijava(to_id, newPrijava);

  const updated = await Seminar.findOneAndUpdate(
    {
      _id: from_id,
      prijave: {
        $elemMatch: { zaposleni_id, noShow: true, transferredTo: null },
      },
    },
    { $set: { "prijave.$.transferredTo": transferOf(to) } },
    { returnDocument: "after" },
  ).lean();
  if (!updated) {
    await Seminar.updateOne(
      { _id: to._id },
      { $pull: { prijave: { zaposleni_id } } },
    );
    throw prijavaChanged();
  }

  // The transfer is saved by now, so a failed comment must not report it as failed.
  try {
    await removePrijavaComment(from_id, zaposleni_id);
    await addPrijavaComment(newPrijava, to.naziv);
  } catch (error) {
    Sentry.captureException(error);
  }
  return updated;
};

// Lets people be transferred again when the prijava they were moved to is gone.
const clearTransfersTo = async (seminar_id: string, zaposleni_id?: string) => {
  await Seminar.updateMany(
    { "prijave.transferredTo.seminar_id": seminar_id },
    { $unset: { "prijave.$[p].transferredTo": 1 } },
    {
      arrayFilters: [
        {
          "p.transferredTo.seminar_id": new Types.ObjectId(seminar_id),
          ...(zaposleni_id && {
            "p.zaposleni_id": new Types.ObjectId(zaposleni_id),
          }),
        },
      ],
    },
  );
};

export const deletePrijava = async (
  zaposleni_id: string,
  seminar_id: string,
) => {
  const isTransferred = await Seminar.exists({
    _id: seminar_id,
    prijave: { $elemMatch: { zaposleni_id, transferredTo: { $ne: null } } },
  });
  if (isTransferred) {
    throw new ExpectedError(
      409,
      "Prijava je u međuvremenu prebačena na drugi seminar. Osvežite stranicu.",
    );
  }

  await clearTransfersTo(seminar_id, zaposleni_id);
  await removePrijavaComment(seminar_id, zaposleni_id);

  return await Seminar.findOneAndUpdate(
    { _id: seminar_id, "prijave.zaposleni_id": zaposleni_id },
    { $pull: { prijave: { zaposleni_id } } },
    { returnDocument: "after" },
  )
    .orFail(prijavaNotFound)
    .lean();
};

export const deleteSeminar = async (id: string) => {
  await clearTransfersTo(id);
  return await Seminar.findOneAndDelete({ _id: id })
    .orFail(seminarNotFound)
    .lean();
};

// TODO: add indexes to optimize aggregation performance
export const searchFirmaSeminars = async (
  pageIndex: number = 0,
  pageSize: number = 50,
  queryParams: FirmaSeminarSearchParams,
) => {
  // Step 1: Count učesnici from the seminari; most firme never had a prijava
  const seminarAggregation = await aggregateSeminarsByFirma(queryParams);

  // Step 2: Load the firme found there that match the firma filters
  const firmaQuery = await createFirmaQuery({
    imeFirme: queryParams.nazivFirme,
    tipoviFirme: queryParams.tipFirme,
    delatnosti: queryParams.delatnost,
    radnaMesta: queryParams.radnaMesta,
    velicineFirme: queryParams.velicineFirme,
  });

  type FirmaProjection = {
    _id: Types.ObjectId;
    naziv_firme: string;
    e_mail: string;
    mesto: { _id: Types.ObjectId; naziv_mesto: string } | null;
    tip_firme: { tip_firme: string } | null;
    delatnost: { delatnost: string } | null;
  };
  const matchingFirmas = (await Firma.find(
    {
      $and: [
        firmaQuery,
        { _id: { $in: seminarAggregation.map((item) => item.firmaId) } },
      ],
    },
    {
      _id: 1,
      naziv_firme: 1,
      e_mail: 1,
      mesto: 1,
      tip_firme: 1,
      delatnost: 1,
    },
  )
    .populate("mesto", "naziv_mesto")
    .populate("tip_firme", "tip_firme")
    .populate("delatnost", "delatnost")
    .lean()) as unknown as FirmaProjection[];

  // Step 3: Join firma metadata with seminar aggregations in TypeScript
  const firmaMap = new Map(matchingFirmas.map((f) => [f._id.toString(), f]));

  const enrichedData = seminarAggregation
    .map((aggData) => {
      const firma = firmaMap.get(aggData.firmaId.toString());
      if (!firma) return null;

      return {
        firmaId: aggData.firmaId,
        naziv: firma.naziv_firme,
        email: firma.e_mail,
        mesto: firma.mesto?.naziv_mesto ?? "",
        tipFirme: firma.tip_firme?.tip_firme ?? "",
        delatnost: firma.delatnost?.delatnost ?? "",
        brojSeminara: aggData.seminars.length,
        totalUcesnici: aggData.totalUcesnici,
        onlineUcesnici: aggData.onlineUcesnici,
        offlineUcesnici: aggData.offlineUcesnici,
        seminars: aggData.seminars,
      };
    })
    .filter((item) => item !== null);

  // Step 4: Sort by totalUcesnici (descending) and naziv (ascending)
  enrichedData.sort((a, b) => {
    if (b.totalUcesnici !== a.totalUcesnici) {
      return b.totalUcesnici - a.totalUcesnici;
    }
    return (a.naziv || "").localeCompare(b.naziv || "");
  });

  // Step 5: Paginate
  const totalDocuments = enrichedData.length;
  const skip = pageIndex * pageSize;
  const paginatedData = enrichedData.slice(skip, skip + pageSize);

  return {
    firmas: paginatedData,
    totalDocuments,
    totalPages: Math.ceil(totalDocuments / pageSize),
  };
};

type SeminarAggregationItem = {
  firmaId: Types.ObjectId;
  seminars: {
    seminar_id: Types.ObjectId;
    naziv: string;
    predavac?: string;
    lokacija?: string;
    onlineCena?: number;
    offlineCena?: number;
    datumi?: Date[];
    totalUcesnici: number;
    onlineUcesnici: number;
    offlineUcesnici: number;
  }[];
  totalUcesnici: number;
  onlineUcesnici: number;
  offlineUcesnici: number;
};

// Helper: Aggregate seminars by firma
const aggregateSeminarsByFirma = async (
  queryParams: FirmaSeminarSearchParams,
) => {
  const pipeline: PipelineStage[] = [];

  // Match seminars based on filters
  const seminarMatch: QueryFilter<SeminarType> = {};
  if (queryParams.nazivSeminara) {
    seminarMatch.naziv = contains(queryParams.nazivSeminara);
  }
  if (queryParams.predavac) {
    seminarMatch.predavac = contains(queryParams.predavac);
  }

  if (queryParams.tipSeminara && queryParams.tipSeminara.length > 0) {
    seminarMatch.tipSeminara = {
      $in: queryParams.tipSeminara.map((id) =>
        Types.ObjectId.createFromHexString(id),
      ),
    };
  }

  const dateRange = toDateRangeFilter(queryParams.datumOd, queryParams.datumDo);
  if (dateRange) {
    // Match if any date in datumi falls within the range
    seminarMatch.datumi = { $elemMatch: dateRange };
  }

  if (Object.keys(seminarMatch).length > 0) {
    pipeline.push({ $match: seminarMatch });
  }

  pipeline.push({ $unwind: "$prijave" });

  // Group by (firma, seminar) to calculate counts per seminar. A no-show keeps
  // the seminar in the list (it may be paid) but is not a participant.
  const attended = { $ne: ["$prijave.noShow", true] };
  pipeline.push({
    $group: {
      _id: {
        firma_id: "$prijave.firma_id",
        seminar_id: "$_id",
      },
      naziv: { $first: "$naziv" },
      predavac: { $first: "$predavac" },
      onlineCena: { $first: "$onlineCena" },
      offlineCena: { $first: "$offlineCena" },
      datumi: { $first: "$datumi" },
      lokacija: { $first: "$lokacija" },
      totalUcesniciSeminar: { $sum: { $cond: [attended, 1, 0] } },
      onlineUcesniciSeminar: {
        $sum: {
          $cond: [
            { $and: [attended, { $eq: ["$prijave.prisustvo", "online"] }] },
            1,
            0,
          ],
        },
      },
      offlineUcesniciSeminar: {
        $sum: {
          $cond: [
            { $and: [attended, { $eq: ["$prijave.prisustvo", "offline"] }] },
            1,
            0,
          ],
        },
      },
    },
  });

  pipeline.push({ $sort: { datumi: -1, "_id.seminar_id": 1 } });

  // Group by firma and collect seminars
  pipeline.push({
    $group: {
      _id: "$_id.firma_id",
      seminars: {
        $push: {
          seminar_id: "$_id.seminar_id",
          naziv: "$naziv",
          predavac: "$predavac",
          lokacija: "$lokacija",
          onlineCena: "$onlineCena",
          offlineCena: "$offlineCena",
          datumi: "$datumi",
          totalUcesnici: "$totalUcesniciSeminar",
          onlineUcesnici: "$onlineUcesniciSeminar",
          offlineUcesnici: "$offlineUcesniciSeminar",
        },
      },
      totalUcesnici: { $sum: "$totalUcesniciSeminar" },
      onlineUcesnici: { $sum: "$onlineUcesniciSeminar" },
      offlineUcesnici: { $sum: "$offlineUcesniciSeminar" },
    },
  });

  // Project final shape
  pipeline.push({
    $project: {
      _id: 0,
      firmaId: "$_id",
      seminars: 1,
      totalUcesnici: 1,
      onlineUcesnici: 1,
      offlineUcesnici: 1,
    },
  });

  return await Seminar.aggregate<SeminarAggregationItem>(pipeline);
};

async function addPrijavaComment(prijava: PrijavaType, seminarNaziv: string) {
  const imePrezime =
    `${prijava.zaposleni_ime || ""} ${prijava.zaposleni_prezime || ""}`.trim();

  await appendKomentar(
    prijava.firma_id,
    `${imePrezime} - ${seminarNaziv} - PRIJAVA`,
    prijava.zaposleni_id,
  );
}

async function removePrijavaComment(
  seminar_id: string,
  zaposleni_id: string,
): Promise<void> {
  const seminar = await Seminar.findById(seminar_id).lean();

  if (!seminar) {
    return;
  }

  const prijava = seminar.prijave.find(
    (p) => p.zaposleni_id.toString() === zaposleni_id,
  );

  if (!prijava) {
    return;
  }

  const imePrezime =
    `${prijava.zaposleni_ime || ""} ${prijava.zaposleni_prezime || ""}`.trim();
  const seminarNaziv = seminar.naziv;

  // Regex pattern:
  // line break, dd.MM.yyyy - escaped(imePrezime) - escaped(seminarNaziv) - PRIJAVA
  const patternString = `\\n?\\d{2}\\.\\d{2}\\.\\d{4} - ${escapeRegex(imePrezime)} - ${escapeRegex(seminarNaziv)} - PRIJAVA`;
  const regex = new RegExp(patternString, "g");

  // Find and update Firma and Zaposleni comments
  const firma = await Firma.findById(prijava.firma_id).lean();
  if (!firma) {
    return;
  }

  const zaposleni = firma.zaposleni.find(
    (z) => z._id.toString() === zaposleni_id,
  );
  const lines = [firma.komentar, zaposleni?.komentar].flatMap(
    (komentar) => komentar?.match(regex) ?? [],
  );
  if (lines.length > 0) {
    await removeFromKomentar(
      firma._id,
      // Sorted, so "\nline" goes before "line" and leaves no empty line behind.
      [...new Set(lines)].sort(),
      zaposleni?._id,
    );
  }
}
