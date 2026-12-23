import { Types } from "mongoose";
import { Firma } from "../models/firma.model";
import { formatToLocalDate } from "../utils/docx.utils";

// Appends "dd.MM.yyyy - text" in the database, so a line someone else just
// added is kept. Returns false when the firma or zaposleni does not exist.
export const appendKomentar = async (
  firmaId: string | Types.ObjectId,
  text: string,
  zaposleniId?: string | Types.ObjectId,
) => {
  const line = `\n${formatToLocalDate(new Date())}${text && ` - ${text}`}`;
  const append = (field: string) => ({
    $concat: [{ $ifNull: [field, ""] }, { $literal: line }],
  });
  const id = zaposleniId && new Types.ObjectId(zaposleniId);

  const { matchedCount } = await Firma.updateOne(
    { _id: firmaId, ...(id && { "zaposleni._id": id }) },
    [
      {
        $set: {
          komentar: append("$komentar"),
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
                        { komentar: append("$$z.komentar") },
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
