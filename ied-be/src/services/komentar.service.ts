import { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { formatToLocalDate } from "../utils/docx.utils";

type Id = string | Types.ObjectId;

// Changes the firma's and the zaposleni's komentar inside the database, so a
// line someone else just added is kept. Returns false when either is missing.
const updateKomentar = async (
  firmaId: Id,
  change: (current: object) => object,
  zaposleniId?: Id,
) => {
  const komentar = (field: string) => change({ $ifNull: [field, ""] });
  const id = zaposleniId && new Types.ObjectId(zaposleniId);

  const { matchedCount } = await Firma.updateOne(
    { _id: firmaId, ...(id && { "zaposleni._id": id }) },
    [
      {
        $set: {
          komentar: komentar("$komentar"),
          ...(id && {
            zaposleni: {
              $map: {
                input: "$zaposleni",
                as: "z",
                in: {
                  $cond: [
                    { $eq: ["$$z._id", id] },
                    {
                      $mergeObjects: [
                        "$$z",
                        { komentar: komentar("$$z.komentar") },
                      ],
                    },
                    "$$z",
                  ],
                },
              },
            },
          }),
        },
      },
    ],
    { updatePipeline: true },
  );
  return matchedCount > 0;
};

// Appends "dd.MM.yyyy - text".
export const appendKomentar = (firmaId: Id, text: string, zaposleniId?: Id) => {
  const line = `\n${formatToLocalDate(new Date())}${text && ` - ${text}`}`;
  return updateKomentar(
    firmaId,
    (current) => ({ $concat: [current, { $literal: line }] }),
    zaposleniId,
  );
};

export const removeFromKomentar = (
  firmaId: Id,
  lines: string[],
  zaposleniId?: Id,
) =>
  updateKomentar(
    firmaId,
    (current) =>
      lines.reduce<object>(
        (input, line) => ({
          $replaceAll: { input, find: { $literal: line }, replacement: "" },
        }),
        current,
      ),
    zaposleniId,
  );
