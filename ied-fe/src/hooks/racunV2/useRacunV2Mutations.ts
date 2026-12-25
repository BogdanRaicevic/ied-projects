import { useMutation } from "@tanstack/react-query";
import { generateAndDownloadRacunV2Pdf } from "../../api/racuni_v2.api";

export const useGenerateRacunV2Pdf = () =>
  useMutation({
    meta: { successMessage: "Preuzimanje je pokrenuto." },
    mutationFn: generateAndDownloadRacunV2Pdf,
  });
