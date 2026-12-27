import { groupBy, orderBy } from "es-toolkit";
import type { SeminarZodType } from "ied-shared";

// Učesnici per firma, the firma that earned the most first. A no-show doesn't count.
export const ucesniciPoFirmi = ({
  prijave,
  onlineCena,
  offlineCena,
}: Pick<SeminarZodType, "prijave" | "onlineCena" | "offlineCena">) => {
  const ucesnici = prijave.filter((prijava) => !prijava.noShow);
  const firme = Object.values(groupBy(ucesnici, (p) => p.firma_id)).map(
    (prijaveFirme) => ({
      naziv: prijaveFirme[0]?.firma_naziv ?? "",
      onlineCena,
      offlineCena,
      onlineUcesnici: prijaveFirme.filter((p) => p.prisustvo === "online")
        .length,
      offlineUcesnici: prijaveFirme.filter((p) => p.prisustvo === "offline")
        .length,
    }),
  );
  return orderBy(
    firme,
    [
      (f) =>
        f.onlineUcesnici * (onlineCena || 0) +
        f.offlineUcesnici * (offlineCena || 0),
    ],
    ["desc"],
  );
};
