import { formatDate } from "date-fns";
import { srLatn } from "date-fns/locale";
import type {
  PrijavaZodType,
  SertifikatTemplateKeyType,
  SertifikatType,
} from "ied-shared";

type BuildSertifikatOptions = {
  brojSertifikata: number;
  seminarDates: Date[];
  seminarName: string;
  templateKey: SertifikatTemplateKeyType;
  imePrezime?: string;
};

// Genitive, as dates require ("3. decembra"); date-fns srLatn only has the nominative.
const MESECI_GENITIV = [
  "januara",
  "februara",
  "marta",
  "aprila",
  "maja",
  "juna",
  "jula",
  "avgusta",
  "septembra",
  "oktobra",
  "novembra",
  "decembra",
];

const formatDay = (date: Date) => formatDate(date, "d.", { locale: srLatn });
const formatMonth = (date: Date) => MESECI_GENITIV[date.getMonth()];
const formatYear = (date: Date) => formatDate(date, "yyyy", { locale: srLatn });

// Serbian list join: ["a", "b", "c"] -> "a, b i c". Pravopis drops an
// ordinal's period before a comma: ["1.", "2.", "3."] -> "1, 2. i 3.".
const joinSerbian = (parts: string[]): string => {
  if (parts.length <= 1) return parts[0] ?? "";
  const beforeComma = parts.slice(0, -2).map((p) => p.replace(/\.$/, ""));
  return `${[...beforeComma, parts[parts.length - 2]].join(", ")} i ${parts[parts.length - 1]}`;
};

// Consolidates seminar dates into a grammatically correct Serbian string:
// - same month:  "1, 2. i 3. juna 2026."
// - same year:   "31. januara i 1. februara 2026."
// - diff years:  "31. decembra 2026. i 1. januara 2027."
// Dates may arrive as Date objects or ISO strings (API data isn't always
// coerced), so normalize to Date before doing any date math.
const formatSeminarDates = (dates: (Date | string)[]): string => {
  const sorted = dates
    .map((date) => new Date(date))
    .sort((a, b) => a.getTime() - b.getTime());
  const first = sorted[0];
  if (!first) return "";

  const sameYear = sorted.every((d) => d.getFullYear() === first.getFullYear());
  const sameMonth =
    sameYear && sorted.every((d) => d.getMonth() === first.getMonth());

  if (sameMonth) {
    return `${joinSerbian(sorted.map(formatDay))} ${formatMonth(first)} ${formatYear(first)}.`;
  }
  if (sameYear) {
    return `${joinSerbian(sorted.map((d) => `${formatDay(d)} ${formatMonth(d)}`))} ${formatYear(first)}.`;
  }
  return joinSerbian(
    sorted.map((d) => `${formatDay(d)} ${formatMonth(d)} ${formatYear(d)}.`),
  );
};

export const getPrijavaFullName = (prijava: PrijavaZodType) => {
  return `${prijava.zaposleni_ime || ""} ${prijava.zaposleni_prezime || ""}`.trim();
};

export const getCertificateWarning = (
  prijava: PrijavaZodType,
  fullName = getPrijavaFullName(prijava),
) => {
  const nameParts = fullName.split(/\s+/).filter(Boolean);

  if (nameParts.length <= 1) {
    return `Ime i prezime nisu validni za firmu: ${prijava.firma_naziv || "Nepoznata firma"}`;
  }

  if (!prijava.firma_naziv?.trim()) {
    return `Naziv firme nije validan za korisnika: ${fullName || "Nepoznat korisnik"}`;
  }

  return null;
};

export const buildSingleSertifikat = (
  prijava: PrijavaZodType,
  options: BuildSertifikatOptions,
) => {
  const fullName = (options.imePrezime ?? getPrijavaFullName(prijava))
    .replace(/\s+/g, " ")
    .trim();
  const warning = getCertificateWarning(prijava, fullName);

  if (warning) {
    return { warning, sertifikat: null };
  }

  return {
    warning: null,
    sertifikat: {
      broj_sertifikata: options.brojSertifikata,
      firma_naziv: prijava.firma_naziv.trim(),
      ime_prezime: fullName,
      seminar_naziv: options.seminarName,
      datumi_seminara: formatSeminarDates(options.seminarDates),
      godina_seminara: formatYear(
        options.seminarDates[0]
          ? new Date(options.seminarDates[0])
          : new Date(),
      ),
      templateKey: options.templateKey,
    } satisfies SertifikatType,
  };
};

export const buildBatchSertifikati = (
  prijave: PrijavaZodType[],
  startingNumber: number,
  seminarName: string,
  seminarDates: Date[],
  templateKey: SertifikatTemplateKeyType,
) => {
  return prijave.reduce(
    (acc, prijava) => {
      const { warning, sertifikat } = buildSingleSertifikat(prijava, {
        brojSertifikata: startingNumber + acc.sertifikati.length,
        seminarDates,
        seminarName,
        templateKey,
      });

      if (warning) {
        acc.warnings.push(warning);
        return acc;
      }

      if (sertifikat) {
        acc.sertifikati.push(sertifikat);
      }

      return acc;
    },
    {
      warnings: [] as string[],
      sertifikati: [] as SertifikatType[],
    },
  );
};
