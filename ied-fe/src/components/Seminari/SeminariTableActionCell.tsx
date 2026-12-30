import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ForwardToInboxIcon from "@mui/icons-material/ForwardToInbox";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableViewIcon from "@mui/icons-material/TableView";
import {
  Box,
  Button,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Stack,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import type { SeminarZodType } from "ied-shared";
import { memo, useMemo, useState } from "react";
import {
  useDeleteSeminarMutation,
  useGenerateSertifikatiMutation,
} from "../../hooks/seminar/useSeminarMutations";
import {
  buildBatchSertifikati,
  getCertificateWarning,
  getPrijavaFullName,
} from "../../utils/certificate";
import CertificateNumberDialog, {
  type CertificateDialogSubmitValues,
} from "./CertificateNumberDialog";

const exportDataToCSV = async ({
  seminar,
  exportSubject,
  csvData,
}: {
  seminar: Partial<SeminarZodType>;
  exportSubject: "seminar" | "klijenti";
  csvData: string;
}) => {
  // Prepend BOM for Excel to recognize UTF-8 encoding of special Serbian characters
  const bom = "\uFEFF";
  const blob = new Blob([bom + csvData], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${seminar.naziv}-${exportSubject}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const SeminariTableActionCell = memo(
  ({
    seminar,
    onEdit,
    onDeleted,
    asButtons = false,
  }: {
    seminar: Partial<SeminarZodType>;
    onEdit?: (seminar: Partial<SeminarZodType>) => void;
    onDeleted?: () => void;
    asButtons?: boolean;
  }) => {
    const prijave = useMemo(
      () => (seminar.prijave ?? []).filter((prijava) => !prijava.noShow),
      [seminar.prijave],
    );
    const deleteSeminarMutation = useDeleteSeminarMutation();
    const exportCsv = useMutation({
      meta: { successMessage: "Preuzimanje je pokrenuto." },
      mutationFn: exportDataToCSV,
    });
    const [isCertificateDialogOpen, setIsCertificateDialogOpen] =
      useState(false);
    const [isSpeedDialOpen, setIsSpeedDialOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const generateSertifikati = useGenerateSertifikatiMutation();

    const closeSpeedDial = () => setIsSpeedDialOpen(false);
    const openSpeedDial = () => setIsSpeedDialOpen(true);

    const handleDelete = (id: string) => {
      if (window.confirm("Da li ste sigurni da želite da obrišete seminar?")) {
        deleteSeminarMutation.mutate(id, { onSuccess: onDeleted });
      }
    };

    const handleExportUcesnikaSeminara = (seminar: Partial<SeminarZodType>) => {
      let csv = "Redni Broj, Naziv firme, Ime i Prezime, Email\n";
      const data = prijave
        .map(
          (p, index) =>
            `${index + 1},${p.firma_naziv},${getPrijavaFullName(p)},${p.zaposleni_email ?? ""}`,
        )
        .join("\n");

      csv += data;
      exportCsv.mutate({ seminar, exportSubject: "klijenti", csvData: csv });
    };

    const handleExportSeminarTable = (seminar: Partial<SeminarZodType>) => {
      const csvRows: string =
        `${seminar.naziv}\n` +
        "Redni Broj, Naziv firme, Ime i Prezime, Email\n" +
        prijave
          .map((p, index) => {
            return `${index + 1}, ${p.firma_naziv},${getPrijavaFullName(p)},${p.zaposleni_email ?? ""}`;
          })
          .join("\n");

      exportCsv.mutate({ seminar, exportSubject: "seminar", csvData: csvRows });
    };

    const dialogMessages = useMemo(() => {
      const messages: string[] = [];

      if (!prijave.length) {
        messages.push(
          "Nema prijava za seminar. Sertifikati ne mogu biti generisani.",
        );
      }

      if (!seminar.naziv) {
        messages.push(
          "Naziv seminara nije validan. Sertifikati ne mogu biti generisani.",
        );
      }

      if (!seminar.datumi?.length) {
        messages.push(
          "Datum seminara nije validan. Sertifikati ne mogu biti generisani.",
        );
      }

      const warningMessages = prijave
        .map((prijava) => getCertificateWarning(prijava))
        .filter((message): message is string => Boolean(message));

      if (warningMessages.length > 0) {
        messages.push(
          "Za navedene korisnike nije bilo moguće generisati sertifikat:",
        );
        messages.push(...warningMessages);
      }

      if (prijave.length > 0 && warningMessages.length === prijave.length) {
        messages.unshift(
          "Za nijednog prijavljenog korisnika nije moguće generisati sertifikat.",
        );
      }

      if (submitError) {
        messages.unshift(submitError);
      }

      return messages;
    }, [seminar.datumi, seminar.naziv, prijave, submitError]);

    const disableDialogConfirm = useMemo(() => {
      if (!prijave.length || !seminar.naziv || !seminar.datumi?.length) {
        return true;
      }

      const invalidCount = prijave.filter((prijava) =>
        Boolean(getCertificateWarning(prijava)),
      ).length;

      return invalidCount === prijave.length;
    }, [seminar.datumi, seminar.naziv, prijave]);

    const handleOpenCertificateDialog = () => {
      setSubmitError(null);
      setIsCertificateDialogOpen(true);
    };

    const handleCloseCertificateDialog = () => {
      if (generateSertifikati.isPending) {
        return;
      }

      setSubmitError(null);
      setIsCertificateDialogOpen(false);
    };

    const handleGenerateCertificates = ({
      certificateNumber,
      brend,
    }: CertificateDialogSubmitValues) => {
      const datumi = seminar.datumi ?? [];
      if (!prijave.length || !seminar.naziv || datumi.length === 0) {
        return;
      }

      const { sertifikati } = buildBatchSertifikati(
        prijave,
        certificateNumber,
        seminar.naziv,
        datumi,
        brend,
      );

      if (sertifikati.length === 0) {
        setSubmitError(
          "Nije moguće generisati nijedan sertifikat za izabrani seminar.",
        );
        return;
      }

      setSubmitError(null);
      generateSertifikati.mutate(sertifikati, {
        onSuccess: () => setIsCertificateDialogOpen(false),
      });
    };

    const actions = [
      ...(onEdit
        ? [
            {
              icon: <EditIcon color="info" />,
              color: "info" as const,
              name: "Izmeni",
              onClick: () => onEdit(seminar),
            },
          ]
        : []),
      {
        icon: <PictureAsPdfIcon color="secondary" />,
        color: "secondary" as const,
        name: "Generiši PDF sertifikate",
        onClick: handleOpenCertificateDialog,
      },
      {
        icon: <ForwardToInboxIcon color="secondary" />,
        color: "secondary" as const,
        name: "Export učesnika",
        onClick: () => handleExportUcesnikaSeminara(seminar),
      },
      {
        icon: <TableViewIcon color="secondary" />,
        color: "secondary" as const,
        name: "Export tabele",
        onClick: () => handleExportSeminarTable(seminar),
      },
      {
        icon: <DeleteIcon color="error" />,
        color: "error" as const,
        name: "Obriši",
        onClick: () => seminar._id && handleDelete(seminar._id),
      },
    ];

    return (
      <>
        {asButtons ? (
          <Stack direction="row" spacing={2}>
            {actions.map((action) => (
              <Button
                key={action.name}
                variant="outlined"
                color={action.color}
                startIcon={action.icon}
                onClick={action.onClick}
              >
                {action.name}
              </Button>
            ))}
          </Stack>
        ) : (
          <Box sx={{ position: "relative", height: 50, width: 50 }}>
            <SpeedDial
              ariaLabel="Akcije za seminar"
              direction="right"
              icon={<SpeedDialIcon />}
              open={isSpeedDialOpen}
              onOpen={openSpeedDial}
              onClose={closeSpeedDial}
              FabProps={{ size: "small" }}
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                "& .MuiSpeedDial-actions": {
                  alignItems: "center",
                  backgroundColor: "rgba(33, 33, 33, 0.94)",
                  borderRadius: 999,
                },
                "& .MuiSpeedDial-actionsClosed": {
                  backgroundColor: "transparent",
                },
              }}
            >
              {actions.map((action) => (
                <SpeedDialAction
                  key={action.name}
                  icon={action.icon}
                  slotProps={{
                    tooltip: {
                      title: action.name,
                    },
                  }}
                  onClick={() => {
                    closeSpeedDial();
                    action.onClick();
                  }}
                />
              ))}
            </SpeedDial>
          </Box>
        )}
        <CertificateNumberDialog
          open={isCertificateDialogOpen}
          title="Postavi početni broj za PDF sertifikate"
          description="Unesite broj od kog kreće numeracija sertifikata za validne prijave. Izvoz će biti ZIP PDF fajlova."
          inputLabel="Početni broj sertifikata"
          brend={seminar.brend}
          alertMessages={dialogMessages}
          alertSeverity={
            disableDialogConfirm || submitError ? "error" : "warning"
          }
          disableConfirm={disableDialogConfirm}
          isSubmitting={generateSertifikati.isPending}
          onClose={handleCloseCertificateDialog}
          onConfirm={handleGenerateCertificates}
        />
      </>
    );
  },
);

export default SeminariTableActionCell;
