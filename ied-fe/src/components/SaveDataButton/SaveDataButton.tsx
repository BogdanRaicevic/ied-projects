import DownloadIcon from "@mui/icons-material/Download";
import Button from "@mui/material/Button";
import { useMutation } from "@tanstack/react-query";
import { strToU8, zipSync } from "fflate";
import type { ParametriPretrage } from "ied-shared";
import { exportFirmaData, exportZaposleniData } from "../../api/firma.api";
import { buildExportCsvs } from "../../utils/exportCsv";

type SaveButton = {
  queryParameters: ParametriPretrage;
  fileName: string;
  exportSubject: "firma" | "zaposleni";
  isWaiting: boolean;
};

export default function ExportDataButton({
  queryParameters,
  fileName,
  exportSubject,
  isWaiting,
}: SaveButton) {
  const downloadZip = (zipped: Uint8Array) => {
    // Copy into a fresh ArrayBuffer so the Blob part is typed as ArrayBuffer
    // (fflate returns Uint8Array<ArrayBufferLike>, which TS rejects directly).
    const buffer = new ArrayBuffer(zipped.byteLength);
    new Uint8Array(buffer).set(zipped);
    const blob = new Blob([buffer], { type: "application/zip" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportData = useMutation({
    meta: { successMessage: "Preuzimanje je pokrenuto." },
    mutationFn: async () => {
      const csvs = buildExportCsvs(
        exportSubject === "firma"
          ? { subject: "firma", data: await exportFirmaData(queryParameters) }
          : {
              subject: "zaposleni",
              data: await exportZaposleniData(queryParameters),
            },
      );

      const zipped = zipSync({
        [`${fileName}_upload.csv`]: strToU8(csvs.upload),
        [`${fileName}_duplikati.csv`]: strToU8(csvs.duplikati),
        [`${fileName}_bez_emaila.csv`]: strToU8(csvs.bezEmaila),
      });

      downloadZip(zipped);
    },
  });

  return (
    <Button
      startIcon={<DownloadIcon />}
      disabled={isWaiting || exportData.isPending}
      onClick={() => exportData.mutate()}
      variant="contained"
      sx={{ m: 1 }}
      size="large"
      color="info"
    >
      Export {exportSubject}
    </Button>
  );
}
