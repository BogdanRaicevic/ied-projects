import * as Sentry from "@sentry/node";
import { omit } from "es-toolkit";
import type {
  ExtendedSearchSeminarType,
  FirmaSeminarSearchParams,
  PrijavaZodType,
  SeminarZodType,
} from "ied-shared";
import { type PipelineStage, type QueryFilter, Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { RacunBaseModel, type RacunBaseType } from "../models/racun.model";
import {
  type PrijavaType,
  Seminar,
  type SeminarType,
} from "./../models/seminar.model";
import { createSeminarQuery } from "../queryBuilders/seminariQueryBuilder";
import { formatToLocalDate } from "../utils/docx.utils";
import { escapeRegex, toDateRangeFilter } from "../utils/utils";
import { resolveTipSeminaraId } from "./tip_seminara.service";

export const createSeminar = async (
  seminarData: SeminarZodType,
): Promise<SeminarType> => {
  const dataToSave = await prepareSeminarData(seminarData);
  const seminar = new Seminar(dataToSave);
  return (await seminar.save()).toObject();
};

export const updateSeminar = async (
  id: string,
  seminarData: SeminarZodType,
): Promise<SeminarType> => {
  // The form holds prijave as they were when it was opened; saving them back
  // would erase registrations and no-shows made since.
  const dataToUpdate = omit(await prepareSeminarData(seminarData), ["prijave"]);

  const updatedSeminar = await Seminar.findByIdAndUpdate(id, dataToUpdate, {
    returnDocument: "after",
  }).lean();

  if (!updatedSeminar) {
    throw new Error("Seminar not found");
  }
  return updatedSeminar;
};

export const searchSeminars = async (qq: ExtendedSearchSeminarType) => {
  const { pageIndex = 0, pageSize = 50, ...filters } = qq;

  const skip = pageIndex * pageSize;
  const mongoQuery = createSeminarQuery(filters);

  const totalDocuments = await Seminar.countDocuments(mongoQuery);

  const seminari = await Seminar.find(mongoQuery, { zaposleni: 0 })
    .sort({ datumi: -1 })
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
  return await Seminar.findById(id).lean();
};

export const getAllSeminars = async () => {
  return await Seminar.find({}, { naziv: 1, datumi: 1, _id: 1 }).lean();
};

const insertPrijava = async (seminar_id: string, prijava: PrijavaZodType) => {
  const transformedPrijava = transformPrijavaToDb(prijava as PrijavaZodType);

  const seminar = await Seminar.findById(seminar_id);
  if (!seminar) {
    throw new Error("Seminar not found");
  }

  // Verify zaposleni exists in firma
  const firma = await Firma.findOne({
    "zaposleni._id": { $eq: transformedPrijava.zaposleni_id },
  }).lean();

  if (!firma) {
    throw new Error("Zaposleni not found in any firma");
  }

  // Atomically find the seminar and push the new prijava if the zaposleni is not already registered
  const updatedSeminar = await Seminar.findOneAndUpdate(
    {
      _id: { $eq: seminar_id },
      "prijave.zaposleni_id": { $ne: transformedPrijava.zaposleni_id },
    },
    { $push: { prijave: transformedPrijava } },
    { returnDocument: "after" },
  ).lean();

  // Existence was already confirmed above, so null here means the $ne guard
  // rejected the update: the zaposleni is already registered.
  return updatedSeminar;
};

export const createPrijava = async (
  seminar_id: string,
  prijava: PrijavaZodType,
) => {
  const seminar = await insertPrijava(seminar_id, prijava);
  if (seminar) {
    // The prijava is saved by now, so a failed comment must not report it as failed.
    await addPrijavaComment(transformPrijavaToDb(prijava), seminar.naziv).catch(
      (error) => Sentry.captureException(error),
    );
  }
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
  ).lean();

const transferOf = ({ _id, naziv, datumi }: SeminarType) => ({
  seminar_id: _id.toString(),
  naziv,
  datum: datumi?.[0],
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
    throw new Error("Only a no-show that was not transferred yet can be moved");
  }

  const to = await insertPrijava(to_id, {
    // Without komercijalista, or the sale is counted for them twice.
    ...omit(prijava, [
      "_id",
      "createdAt",
      "komercijalista",
      "noShow",
      "transferredTo",
    ]),
    firma_id: prijava.firma_id.toString(),
    zaposleni_id,
    prisustvo,
    transferredFrom: transferOf(from),
  });
  if (!to) return null;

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
    throw new Error("Someone else changed this prijava at the same time");
  }

  // The transfer is saved by now, so a failed comment must not report it as failed.
  try {
    await removePrijavaComment(from_id, zaposleni_id);
    await addPrijavaComment(prijava, to.naziv);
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
    throw new Error("Delete the prijava this one was transferred to first");
  }

  await clearTransfersTo(seminar_id, zaposleni_id);
  await removePrijavaComment(seminar_id, zaposleni_id);

  const updatedSeminar = await Seminar.findOneAndUpdate(
    { _id: seminar_id, "prijave.zaposleni_id": zaposleni_id },
    { $pull: { prijave: { zaposleni_id } } },
    { returnDocument: "after" },
  ).lean();

  return updatedSeminar;
};

export const deleteSeminar = async (id: string) => {
  await clearTransfersTo(id);
  const seminar = await Seminar.findOneAndDelete({ _id: id }).lean();

  return seminar;
};

export const getZaposleniIdsFromSeminars = async (
  seminarIds: string[],
): Promise<string[]> => {
  if (seminarIds.length > 0) {
    const seminars = await Seminar.find(
      { _id: { $in: seminarIds } },
      { "prijave.zaposleni_id": 1 },
    ).lean<Pick<SeminarType, "prijave">[]>();

    return seminars.flatMap((s) =>
      s.prijave.map((p) => p.zaposleni_id.toString()),
    );
  }
  return [];
};

// TODO: add indexes to optimize aggregation performance
export const searchFirmaSeminars = async (
  pageIndex: number = 0,
  pageSize: number = 50,
  queryParams: FirmaSeminarSearchParams,
) => {
  // Step 1: Query and filter Firma collection
  const firmaQuery = buildFirmaQuery(queryParams);

  type FirmaProjection = {
    _id: Types.ObjectId;
    naziv_firme: string;
    e_mail: string;
    mesto: { _id: Types.ObjectId; naziv_mesto: string } | null;
    tip_firme: { tip_firme: string } | null;
    delatnost: { delatnost: string } | null;
  };
  const allMatchingFirmas = (await Firma.find(firmaQuery, {
    _id: 1,
    naziv_firme: 1,
    e_mail: 1,
    mesto: 1,
    tip_firme: 1,
    delatnost: 1,
  })
    .populate("mesto", "naziv_mesto")
    .populate("tip_firme", "tip_firme")
    .populate("delatnost", "delatnost")
    .lean()) as unknown as FirmaProjection[];

  if (allMatchingFirmas.length === 0) {
    return {
      firmas: [],
      totalDocuments: 0,
      totalPages: 0,
    };
  }

  const firmaIds = allMatchingFirmas.map((f) => f._id as Types.ObjectId);

  // Step 2: Aggregate seminars for these firmas
  const seminarAggregation = await aggregateSeminarsByFirma(
    firmaIds,
    queryParams,
  );

  // Step 2.5: Fetch racuni for all firma-seminar pairs
  const racuniMap = await fetchRacuniForSeminars(seminarAggregation);

  // Step 3: Join firma metadata with seminar aggregations in TypeScript
  const firmaMap = new Map(allMatchingFirmas.map((f) => [f._id.toString(), f]));

  const enrichedData = seminarAggregation
    .map((aggData) => {
      const firma = firmaMap.get(aggData.firmaId.toString());
      if (!firma) return null;

      // Enrich each seminar with ukupnaNaknada from racuni
      const enrichedSeminars = aggData.seminars.map((seminar) => {
        const racunKey = `${aggData.firmaId.toString()}_${seminar.seminar_id.toString()}`;
        let ukupnaNaknada = racuniMap.get(racunKey) ?? null;

        // If no racun exists, calculate from participant counts and prices
        if (ukupnaNaknada === null) {
          const onlineTotal =
            (seminar.onlineCena ?? 0) * (seminar.onlineUcesnici ?? 0);
          const offlineTotal =
            (seminar.offlineCena ?? 0) * (seminar.offlineUcesnici ?? 0);
          ukupnaNaknada = onlineTotal + offlineTotal;
        }

        return {
          ...seminar,
          ukupnaNaknada,
        };
      });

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
        seminars: enrichedSeminars,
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

const transformPrijavaToDb = (prijava: PrijavaZodType): PrijavaType => {
  return {
    ...prijava,
    firma_id: new Types.ObjectId(prijava.firma_id),
    zaposleni_id: new Types.ObjectId(prijava.zaposleni_id),
    _id: prijava._id ? new Types.ObjectId(prijava._id) : undefined,
  } as PrijavaType;
};

const prepareSeminarData = async (seminarData: SeminarZodType) => {
  const { tipSeminara, ...rest } = seminarData;

  const transformedPrijave = (seminarData.prijave || []).map((prijava) =>
    transformPrijavaToDb(prijava as PrijavaZodType),
  );

  const data: any = {
    ...rest,
    prijave: transformedPrijave,
    tipSeminara: await resolveTipSeminaraId(tipSeminara),
  };

  return data;
};

// Helper: Build Firma query from search params
const buildFirmaQuery = (queryParams: FirmaSeminarSearchParams) => {
  const query: any = {};

  if (queryParams.nazivFirme) {
    query.naziv_firme = {
      $regex: escapeRegex(queryParams.nazivFirme),
      $options: "i",
    };
  }

  if (queryParams.tipFirme && queryParams.tipFirme.length > 0) {
    query.tip_firme = { $in: queryParams.tipFirme };
  }

  if (queryParams.delatnost && queryParams.delatnost.length > 0) {
    query.delatnost = { $in: queryParams.delatnost };
  }

  if (queryParams.velicineFirme && queryParams.velicineFirme.length > 0) {
    query.velicina_firme = { $in: queryParams.velicineFirme };
  }

  // Note: radnaMesta filtering would require a more complex approach
  // involving nested document queries on zaposleni array

  return query;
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
  firmaIds: Types.ObjectId[],
  queryParams: FirmaSeminarSearchParams,
) => {
  const pipeline: PipelineStage[] = [];

  // Match seminars based on filters
  const seminarMatch: any = {};
  if (queryParams.nazivSeminara) {
    seminarMatch.naziv = {
      $regex: escapeRegex(queryParams.nazivSeminara),
      $options: "i",
    };
  }
  if (queryParams.predavac) {
    seminarMatch.predavac = {
      $regex: escapeRegex(queryParams.predavac),
      $options: "i",
    };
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

  // Unwind prijave and filter by firma IDs
  pipeline.push(
    { $unwind: "$prijave" },
    {
      $match: {
        "prijave.firma_id": { $in: firmaIds },
      },
    },
  );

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

  pipeline.push({ $sort: { datumi: -1 } });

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

// Helper: Fetch racuni for firma-seminar pairs with priority logic
const fetchRacuniForSeminars = async (
  seminarAggregation: any[],
): Promise<Map<string, number>> => {
  // Extract all firma-seminar pairs
  const firmaSeminarPairs: Array<{
    firma_id: Types.ObjectId;
    seminar_id: Types.ObjectId;
  }> = [];

  for (const aggData of seminarAggregation) {
    for (const seminar of aggData.seminars) {
      firmaSeminarPairs.push({
        firma_id: aggData.firmaId,
        seminar_id: seminar.seminar_id,
      });
    }
  }

  if (firmaSeminarPairs.length === 0) {
    return new Map();
  }

  // Fetch all relevant racuni (predracun and konacniRacun types)
  const racunFilter: QueryFilter<RacunBaseType> = {
    tipRacuna: { $in: ["predracun", "konacniRacun"] },
    "primalacRacuna.firma_id": {
      $in: firmaSeminarPairs.map((p) => p.firma_id),
    },
    "seminar.seminar_id": {
      $in: firmaSeminarPairs.map((p) => p.seminar_id),
    },
  };

  const racuni = await RacunBaseModel.find(racunFilter).lean();

  // Build map: first racun found wins, no overwriting
  const racuniMap = new Map<string, number>();

  for (const racun of racuni) {
    if (
      racun.primalacRacuna?.firma_id &&
      racun.seminar?.seminar_id &&
      (racun as any).calculations?.ukupnaNaknada != null
    ) {
      const key = `${racun.primalacRacuna.firma_id.toString()}_${racun.seminar.seminar_id.toString()}`;

      // Only set if not already present
      if (!racuniMap.has(key)) {
        racuniMap.set(key, (racun as any).calculations.ukupnaNaknada);
      }
    }
  }

  return racuniMap;
};

// Appends in the database, so a line someone else just added is kept.
async function addPrijavaComment(prijava: PrijavaType, seminarNaziv: string) {
  const imePrezime =
    `${prijava.zaposleni_ime || ""} ${prijava.zaposleni_prezime || ""}`.trim();
  const line = `\n${formatToLocalDate(new Date())} - ${imePrezime} - ${seminarNaziv} - PRIJAVA`;
  const append = (field: string) => ({
    $concat: [{ $ifNull: [field, ""] }, line],
  });

  await Firma.updateOne(
    { _id: prijava.firma_id, "zaposleni._id": prijava.zaposleni_id },
    [
      {
        $set: {
          komentar: append("$komentar"),
          zaposleni: {
            $map: {
              input: "$zaposleni",
              as: "z",
              in: {
                $cond: [
                  { $eq: ["$$z._id", prijava.zaposleni_id] },
                  {
                    $mergeObjects: [
                      "$$z",
                      { komentar: append("$$z.komentar") },
                    ],
                  },
                  "$$z",
                ],
              },
            },
          },
        },
      },
    ],
    { updatePipeline: true },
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

  const updateOps: Record<string, any> = {};

  if (firma.komentar) {
    updateOps["komentar"] = firma.komentar.replace(regex, "");
  }

  const zaposleni = firma.zaposleni.find(
    (z) => z._id.toString() === zaposleni_id,
  );

  if (zaposleni?.komentar) {
    updateOps["zaposleni.$[z].komentar"] = zaposleni.komentar.replace(
      regex,
      "",
    );
  }

  if (Object.keys(updateOps).length > 0) {
    const updateOptions: any = {};
    if (updateOps["zaposleni.$[z].komentar"] !== undefined) {
      updateOptions.arrayFilters = [
        { "z._id": new Types.ObjectId(zaposleni_id) },
      ];
    }
    await Firma.updateOne(
      { _id: firma._id },
      { $set: updateOps },
      updateOptions,
    );
  }
}
