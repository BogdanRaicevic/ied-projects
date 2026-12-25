import {
  type ContactTypeEnum,
  type Email,
  type ExportFirma,
  type ExportZaposlenih,
  type FirmaType as FirmaInput,
  type LastContactKomentar,
  MAILING_STATUS,
  type MailingStatus,
  type ParametriPretrage,
  type ZaposleniType,
} from "ied-shared";
import type { PipelineStage, Types } from "mongoose";
import { Firma, type FirmaType } from "../models/firma.model";
import type { Zaposleni } from "../models/zaposleni.model";
import {
  createFirmaQuery,
  createZaposleniListQuery,
} from "../queryBuilders/firmaQueryBuilder";
import { ExpectedError } from "../utils/expectedError";
import { resolveDelatnostId } from "./delatnost.service";
import { isEmailSuppressed, normalizeEmail } from "./email_suppression.service";
import { appendKomentar } from "./komentar.service";
import { resolveMestoId } from "./mesto.service";
import { resolveRadnoMestoId } from "./radno_mesto.service";
import { resolveTipFirmeId } from "./tip_firme.service";

const firmaNotFound = () => new ExpectedError(404, "Firma nije pronađena.");
const zaposleniNotFound = () =>
  new ExpectedError(404, "Zaposleni nije pronađen.");

const statusForEmail = async (email?: string): Promise<MailingStatus> =>
  (await isEmailSuppressed(email)) ?? MAILING_STATUS.SUBSCRIBED;

// mailing_status follows the email and is never taken from the client. Only
// recomputed when the email changes: an unchanged email already has it.
const syncMailingStatus = async (
  data: { e_mail?: string; mailing_status?: MailingStatus },
  persistedEmail: () => Promise<string | undefined>,
) => {
  delete data.mailing_status;
  if (
    data.e_mail !== undefined &&
    normalizeEmail(data.e_mail) !== normalizeEmail(await persistedEmail())
  ) {
    data.mailing_status = await statusForEmail(data.e_mail);
  }
};

export const findFirmaById = async (id: string): Promise<FirmaType> => {
  return await Firma.findById(id).orFail(firmaNotFound).lean();
};

export const deleteFirmaById = async (id: string): Promise<FirmaType> => {
  return await Firma.findByIdAndDelete(id).orFail(firmaNotFound).exec();
};

export const create = async (
  firmaData: Partial<FirmaInput>,
): Promise<FirmaType> => {
  firmaData.mailing_status = await statusForEmail(firmaData.e_mail);
  firmaData.tip_firme = await resolveTipFirmeId(firmaData.tip_firme);
  firmaData.delatnost = await resolveDelatnostId(firmaData.delatnost);
  firmaData.mesto = await resolveMestoId(firmaData.mesto);
  for (const z of firmaData.zaposleni ?? []) {
    z.mailing_status = await statusForEmail(z.e_mail);
    z.radno_mesto = await resolveRadnoMestoId(z.radno_mesto);
  }

  const firma = new Firma(firmaData);
  const doc = await firma.save();
  return doc.toObject({
    virtuals: true,
    versionKey: false,
  });
};

export const updateFirmaById = async (
  id: string,
  firmaData: Partial<FirmaInput>,
): Promise<FirmaType> => {
  await syncMailingStatus(
    firmaData,
    async () => (await Firma.findById(id, { e_mail: 1 }).lean())?.e_mail,
  );
  if (firmaData.tip_firme !== undefined) {
    firmaData.tip_firme = await resolveTipFirmeId(firmaData.tip_firme);
  }
  if (firmaData.delatnost !== undefined) {
    firmaData.delatnost = await resolveDelatnostId(firmaData.delatnost);
  }
  if (firmaData.mesto !== undefined) {
    firmaData.mesto = await resolveMestoId(firmaData.mesto);
  }

  return await Firma.findOneAndUpdate(
    { _id: id },
    { $set: firmaData },
    { returnDocument: "after", runValidators: true },
  )
    .orFail(firmaNotFound)
    .lean();
};

export const search = async (
  queryParameters: ParametriPretrage,
  pageIndex = 0,
  pageSize = 50,
) => {
  const skip = pageIndex * pageSize;
  const mongoQuery = await createFirmaQuery(queryParameters);

  const totalDocuments = await Firma.countDocuments(mongoQuery);

  return {
    firmas: await Firma.find(mongoQuery, { zaposleni: 0 })
      .sort({ naziv_firme: 1, _id: 1 })
      .skip(skip)
      .limit(pageSize),
    totalDocuments,
    totalPages: Math.ceil(totalDocuments / pageSize),
  };
};

type ZaposleniRow = Zaposleni & {
  firma_id: Types.ObjectId;
  firma_naziv: string;
  firma_email?: string;
  firma_telefon?: string;
};

// One row per matching zaposleni of the matching firme.
const zaposleniRows = async (
  params: ParametriPretrage,
): Promise<PipelineStage[]> => [
  { $match: await createFirmaQuery(params) },
  { $unwind: "$zaposleni" },
  {
    $replaceWith: {
      $mergeObjects: [
        "$zaposleni",
        {
          firma_id: "$_id",
          firma_naziv: "$naziv_firme",
          firma_email: "$e_mail",
          firma_telefon: "$telefon",
        },
      ],
    },
  },
  { $match: await createZaposleniListQuery(params) },
];

export const searchZaposleni = async (
  queryParameters: ParametriPretrage,
  pageIndex = 0,
  pageSize = 50,
) => {
  const rows = await zaposleniRows(queryParameters);

  const [zaposleni, [count]] = await Promise.all([
    Firma.aggregate<ZaposleniRow>([
      ...rows,
      { $sort: { firma_naziv: 1, firma_id: 1, prezime: 1, ime: 1, _id: 1 } },
      { $skip: pageIndex * pageSize },
      { $limit: pageSize },
    ]),
    Firma.aggregate<{ total: number }>([...rows, { $count: "total" }]),
  ]);

  return { zaposleni, totalDocuments: count?.total ?? 0 };
};

// Each export applies only its own level's status filter, so a firma's email
// isn't dropped because of its zaposleni (and vice versa). A missing filter
// (e.g. an old FE bundle during a deploy) means SUBSCRIBED, never everything.
const withExportStatus = (
  params: ParametriPretrage,
  level: "firmaMailingStatus" | "zaposleniMailingStatus",
): ParametriPretrage => ({
  ...params,
  firmaMailingStatus: undefined,
  zaposleniMailingStatus: undefined,
  [level]: params[level] ?? [MAILING_STATUS.SUBSCRIBED],
});

export const exportSearchedFirmaData = async (
  queryParameters: ParametriPretrage,
): Promise<ExportFirma> => {
  const mongoQuery = await createFirmaQuery(
    withExportStatus(queryParameters, "firmaMailingStatus"),
  );

  const firme = await Firma.find(mongoQuery, {
    naziv_firme: 1,
    e_mail: 1,
    _id: 0,
  }).lean();

  // Rows without an email are kept so the export can list them separately.
  const res: ExportFirma = firme.map((doc) => ({
    naziv_firme: doc.naziv_firme,
    e_mail: doc.e_mail ?? "",
  }));

  return res;
};

export const exportSearchedZaposleniData = async (
  queryParameters: ParametriPretrage,
): Promise<ExportZaposlenih> => {
  const params = withExportStatus(queryParameters, "zaposleniMailingStatus");

  const zaposleni = await Firma.aggregate<ZaposleniRow>([
    ...(await zaposleniRows(params)),
    { $project: { ime: 1, prezime: 1, e_mail: 1, firma_naziv: 1 } },
  ]);

  return zaposleni.map(({ ime, prezime, e_mail, firma_naziv }) => ({
    imePrezime: [ime, prezime].filter(Boolean).join(" "),
    firma_naziv,
    e_mail: e_mail ?? "",
  }));
};

export const createZaposleni = async (
  firmaId: string,
  zaposleniData: ZaposleniType,
) => {
  zaposleniData.radno_mesto = await resolveRadnoMestoId(
    zaposleniData.radno_mesto,
  );

  zaposleniData.mailing_status = await statusForEmail(zaposleniData.e_mail);

  const updatedFirma = await Firma.findByIdAndUpdate(
    firmaId,
    { $push: { zaposleni: zaposleniData } },
    { returnDocument: "after", runValidators: true },
  )
    .orFail(firmaNotFound)
    .lean();

  return updatedFirma;
};

export const updateZaposleni = async (
  firmaId: string,
  zaposleniId: string,
  zaposleniData: Partial<ZaposleniType>,
) => {
  // Partial update: radno_mesto may be missing.
  if (zaposleniData.radno_mesto !== undefined) {
    zaposleniData.radno_mesto = await resolveRadnoMestoId(
      zaposleniData.radno_mesto,
    );
  }

  await syncMailingStatus(
    zaposleniData,
    async () =>
      (
        await Firma.findOne(
          { _id: firmaId, "zaposleni._id": zaposleniId },
          { "zaposleni.$": 1 },
        ).lean()
      )?.zaposleni?.[0]?.e_mail,
  );
  const updateObject: Record<string, unknown> = {};
  for (const key in zaposleniData) {
    updateObject[`zaposleni.$.${key}`] =
      zaposleniData[key as keyof typeof zaposleniData];
  }

  const updatedFirma = await Firma.findOneAndUpdate(
    { _id: firmaId, "zaposleni._id": zaposleniId },
    { $set: updateObject },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .orFail(zaposleniNotFound)
    .lean();

  return updatedFirma;
};

export const deleteZaposleni = async (firmaId: string, zaposleniId: string) => {
  const updatedFirma = await Firma.findOneAndUpdate(
    { _id: firmaId, "zaposleni._id": zaposleniId },
    { $pull: { zaposleni: { _id: zaposleniId } } },
    { returnDocument: "after" },
  )
    .orFail(zaposleniNotFound)
    .lean();

  return updatedFirma;
};

export const updateLastContact = async ({
  firmaId,
  contactType,
  userEmail,
  komentar,
  zaposleni_id,
}: LastContactKomentar & {
  firmaId: string;
  contactType: ContactTypeEnum;
  userEmail: Email;
}) => {
  if (
    komentar !== undefined &&
    !(await appendKomentar(firmaId, komentar, zaposleni_id))
  ) {
    throw new ExpectedError(404, "Firma ili zaposleni nije pronađen.");
  }

  const updatedFirma = await Firma.findByIdAndUpdate(
    firmaId,
    {
      $push: {
        last_contacted: {
          e_mail: userEmail,
          contact_type: contactType,
          date: new Date(),
        },
      },
    },
    { returnDocument: "after", runValidators: true },
  )
    .orFail(firmaNotFound)
    .lean();

  return updatedFirma;
};
