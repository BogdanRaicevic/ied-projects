import {
  type ContactTypeEnum,
  type Email,
  type ExportFirma,
  type ExportZaposlenih,
  type FirmaType as FirmaInput,
  type LastContactKomentar,
  MAILING_STATUS,
  type MailingStatus,
  NEGACIJA,
  type ParametriPretrage,
  type ZaposleniType,
} from "ied-shared";
import { Firma, type FirmaType } from "../models/firma.model";
import {
  createFirmaQuery,
  mailingStatusFilter,
  toObjectIds,
} from "../queryBuilders/firmaQueryBuilder";
import { resolveDelatnostId } from "./delatnost.service";
import { isEmailSuppressed, normalizeEmail } from "./email_suppression.service";
import { appendKomentar } from "./komentar.service";
import { resolveMestoId } from "./mesto.service";
import { resolveRadnoMestoId } from "./radno_mesto.service";
import { getZaposleniIdsFromSeminars } from "./seminar.service";
import { resolveTipFirmeId } from "./tip_firme.service";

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

export const findFirmaById = async (id: string): Promise<FirmaType | null> => {
  try {
    return await Firma.findById(id).lean();
  } catch (error) {
    console.error("Error finding firma by id:", error);
    throw error;
  }
};

export const deleteFirmaById = async (
  id: string,
): Promise<FirmaType | null> => {
  return await Firma.findByIdAndDelete(id).exec();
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
): Promise<FirmaType | null> => {
  try {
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
    ).lean();
  } catch (error) {
    console.error("Error updating firma:", error);
    throw error;
  }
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
      .sort({ naziv_firme: 1 })
      .skip(skip)
      .limit(pageSize),
    totalDocuments,
    totalPages: Math.ceil(totalDocuments / pageSize),
  };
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
    { forExport: true },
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
  const exportParams = withExportStatus(
    queryParameters,
    "zaposleniMailingStatus",
  );
  const mongoQuery = await createFirmaQuery(exportParams, { forExport: true });

  const seminarAttendees: string[] = await getZaposleniIdsFromSeminars(
    queryParameters.seminari || [],
  );

  if (queryParameters.negacije?.includes(NEGACIJA.radnoMesto)) {
    mongoQuery.zaposleni = {
      $elemMatch: {
        radno_mesto: { $nin: toObjectIds(queryParameters.radnaMesta ?? []) },
      },
    };
  }

  const cursor = Firma.find(mongoQuery, {
    naziv_firme: 1,
    zaposleni: 1,
    _id: 0,
  })
    .lean()
    .cursor();

  const res: ExportZaposlenih = [];
  const statusi = mailingStatusFilter(exportParams.zaposleniMailingStatus);

  // Streams firme one at a time: full zaposleni arrays are too big to load at once.
  for await (const doc of cursor) {
    if (doc.zaposleni) {
      for (const z of doc.zaposleni) {
        if (!z._id?.toString()) {
          console.warn("Zaposleni missing _id:", z);
          continue;
        }

        // Same rule as the query: the status filter only judges an email.
        if (statusi && z.e_mail && !statusi.includes(z.mailing_status)) {
          continue;
        }

        const isZaposleniInSeminar =
          seminarAttendees?.includes(z._id.toString()) ?? false;
        const isRadnoMestoNegated =
          queryParameters.negacije?.includes(NEGACIJA.radnoMesto) ?? false;
        const isRadnoMestoIncluded =
          queryParameters.radnaMesta?.includes(z.radno_mesto?.toString()) ??
          false;
        const hasNoRadnaMestaFilter =
          !queryParameters.radnaMesta ||
          queryParameters.radnaMesta.length === 0;
        // Skip if zaposleni is not in the specified seminars
        const isNegateSeminar =
          queryParameters.negacije?.includes(NEGACIJA.seminar) ?? false;
        if (
          !isNegateSeminar &&
          queryParameters.seminari &&
          queryParameters.seminari.length > 0 &&
          !isZaposleniInSeminar
        ) {
          continue;
        }

        if (
          hasNoRadnaMestaFilter ||
          isRadnoMestoIncluded !== isRadnoMestoNegated
        ) {
          res.push({
            imePrezime: [z.ime, z.prezime].filter(Boolean).join(" "),
            firma_naziv: doc.naziv_firme,
            e_mail: z.e_mail ?? "",
          });
        }
      }
    }
  }

  return res;
};

export const createZaposleni = async (
  firmaId: string,
  zaposleniData: ZaposleniType,
) => {
  try {
    zaposleniData.radno_mesto = await resolveRadnoMestoId(
      zaposleniData.radno_mesto,
    );

    zaposleniData.mailing_status = await statusForEmail(zaposleniData.e_mail);

    const updatedFirma = await Firma.findByIdAndUpdate(
      firmaId,
      { $push: { zaposleni: zaposleniData } },
      { returnDocument: "after", runValidators: true },
    ).lean();

    return updatedFirma;
  } catch (error) {
    console.error("Error creating zaposleni:", error);
    throw error;
  }
};

export const updateZaposleni = async (
  firmaId: string,
  zaposleniId: string,
  zaposleniData: Partial<ZaposleniType>,
) => {
  try {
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
    ).lean();

    return updatedFirma;
  } catch (error) {
    console.error("Error updating zaposleni:", error);
    throw error;
  }
};

export const deleteZaposleni = async (firmaId: string, zaposleniId: string) => {
  try {
    const updatedFirma = await Firma.findOneAndUpdate(
      { _id: firmaId, "zaposleni._id": zaposleniId },
      { $pull: { zaposleni: { _id: zaposleniId } } },
      { returnDocument: "after" },
    ).lean();

    return updatedFirma;
  } catch (error) {
    console.error("Error deleting zaposleni:", error);
    throw error;
  }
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
  try {
    if (
      komentar !== undefined &&
      !(await appendKomentar(firmaId, komentar, zaposleni_id))
    ) {
      return null;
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
    ).lean();

    return updatedFirma;
  } catch (error) {
    console.error("Error adding last contacted:", error);
    throw error;
  }
};
