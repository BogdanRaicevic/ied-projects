import DeleteIcon from "@mui/icons-material/Delete";
import EventRepeatIcon from "@mui/icons-material/EventRepeat";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PersonIcon from "@mui/icons-material/Person";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import {
  Alert,
  Badge,
  Box,
  Chip,
  Collapse,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import type { PrijavaZodType, SeminarZodType } from "ied-shared";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useDeletePrijavaMutation,
  useGenerateSertifikatiMutation,
  useNoShowMutation,
} from "../../hooks/seminar/useSeminarMutations";
import {
  buildSingleSertifikat,
  getCertificateWarning,
  getPrijavaFullName,
} from "../../utils/certificate";
import TransferPrijavaDialog from "../Dialogs/TransferPrijavaDialog";
import CertificateNumberDialog, {
  type CertificateDialogSubmitValues,
} from "./CertificateNumberDialog";

const transferLabel = ({
  naziv,
  datum,
}: NonNullable<PrijavaZodType["transferredTo"]>) =>
  `„${naziv}“${datum ? `, ${format(new Date(datum), "dd.MM.yyyy")}` : ""}`;

export default function PrijaveSeminarTable({
  seminarId,
  seminarDates,
  seminarName,
  tipSeminara,
  prijave,
}: {
  seminarId: string;
  seminarDates: Date[];
  seminarName: string;
  tipSeminara: SeminarZodType["tipSeminara"];
  prijave: PrijavaZodType[];
}) {
  const [open, setOpen] = useState(false);
  const [selectedPrijava, setSelectedPrijava] = useState<PrijavaZodType | null>(
    null,
  );
  const [transferring, setTransferring] = useState<PrijavaZodType | null>(null);
  const [certificateName, setCertificateName] = useState("");
  // Local validation message; server errors come from the mutation.
  const [submitError, setSubmitError] = useState<string | null>(null);
  const generateSertifikati = useGenerateSertifikatiMutation();
  const errorMessage =
    submitError ??
    (generateSertifikati.error
      ? generateSertifikati.error.message ||
        "Došlo je do greške prilikom generisanja sertifikata."
      : null);
  const clearErrors = () => {
    setSubmitError(null);
    generateSertifikati.reset();
  };

  const deletePrijava = useDeletePrijavaMutation();
  const noShow = useNoShowMutation();
  const noShowCount = prijave.filter((prijava) => prijava.noShow).length;
  const toInvoice = prijave.filter(
    (prijava) => !prijava.noShow && !prijava.transferredFrom,
  );

  const onPrijavaDelete = async (zaposleni_id: string, seminar_id: string) => {
    const confirmed = window.confirm(
      "Da li ste sigurni da želite da obrišete prijavu?",
    );
    if (confirmed) {
      await deletePrijava.mutateAsync({
        zaposleniId: zaposleni_id,
        seminarId: seminar_id,
      });
    }
  };

  const navigate = useNavigate();
  const handleCreateRacun = () => {
    navigate("/racuni", { state: { prijave: toInvoice, seminarId } });
  };

  const handleOpenCertificateDialog = (prijava: PrijavaZodType) => {
    setSelectedPrijava(prijava);
    setCertificateName(getPrijavaFullName(prijava));
    clearErrors();
  };

  const handleCloseCertificateDialog = () => {
    if (generateSertifikati.isPending) {
      return;
    }

    setSelectedPrijava(null);
    clearErrors();
  };

  const selectedWarning = selectedPrijava
    ? getCertificateWarning(selectedPrijava, certificateName)
    : "Prijava nije izabrana.";

  const dialogMessages = [
    ...(errorMessage ? [errorMessage] : []),
    ...(selectedWarning ? [selectedWarning] : []),
  ];

  const handleGenerateSingleCertificate = ({
    certificateNumber,
    templateKey,
  }: CertificateDialogSubmitValues) => {
    if (!selectedPrijava) {
      return;
    }

    const { sertifikat, warning } = buildSingleSertifikat(selectedPrijava, {
      brojSertifikata: certificateNumber,
      seminarDates,
      seminarName,
      templateKey,
      imePrezime: certificateName,
    });

    if (warning || !sertifikat) {
      setSubmitError(
        warning ?? "Nije moguće generisati sertifikat za izabranu prijavu.",
      );
      return;
    }

    setSubmitError(null);
    generateSertifikati.mutate([sertifikat], {
      onSuccess: () => setSelectedPrijava(null),
    });
  };

  // Story 7.2.1/7.2.2: V2 entry mirrors V1's nav-state shape
  // (`{ prijave, seminarId }`) so the same handler signature works for both.
  // `firmaId` is intentionally not passed separately — V2's prefill hook
  // reads it from `prijave[0].firma_id` to match V1's existing convention.
  const handleCreateRacunV2 = () => {
    navigate("/racuni-v2", { state: { prijave: toInvoice, seminarId } });
  };

  return (
    <>
      <TableRow sx={{ backgroundColor: "#95bb9f" }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
            disabled={prijave.length === 0}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          {toInvoice.length > 0 && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title="Kreiraj račun (V1)">
                <IconButton
                  color="success"
                  onClick={() => {
                    handleCreateRacun();
                  }}
                >
                  <MonetizationOnIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Kreiraj V2 račun">
                {/* Same icon as V1 keeps the action recognizable as "create
                  račun"; the small "V2" badge is the only visual
                  differentiator. Different icon would suggest a different
                  action — these do the same thing on different stacks. */}
                <IconButton
                  color="primary"
                  onClick={() => {
                    handleCreateRacunV2();
                  }}
                >
                  <Badge
                    badgeContent="V2"
                    color="primary"
                    overlap="circular"
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "right",
                    }}
                    sx={{
                      "& .MuiBadge-badge": {
                        fontSize: "0.55rem",
                        height: 14,
                        minWidth: 18,
                        padding: "0 4px",
                      },
                    }}
                  >
                    <MonetizationOnIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </TableCell>
        <TableCell>{prijave[0]?.firma_naziv}</TableCell>
        <TableCell>{prijave[0]?.firma_email}</TableCell>
        <TableCell>{prijave[0]?.firma_telefon}</TableCell>
        <TableCell>
          {prijave.length}
          {noShowCount > 0 && (
            <Box
              component="span"
              sx={{ ml: 0.5, color: "error.dark", fontWeight: "bold" }}
            >
              -{noShowCount}
            </Box>
          )}
        </TableCell>
      </TableRow>
      <TableRow key={prijave[0]?.firma_id} sx={{ backgroundColor: "#c8d3c8" }}>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Typography variant="h6" gutterBottom component="div">
                Prijavljeni
              </Typography>
              {noShow.isError && (
                <Alert severity="error">
                  Greška pri čuvanju dolaska. Pokušajte ponovo.
                </Alert>
              )}
              <Table size="small" aria-label="prijave">
                <TableHead>
                  <TableRow>
                    <TableCell>Akcije</TableCell>
                    <TableCell>Ime</TableCell>
                    <TableCell>Prezime</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Telefon</TableCell>
                    <TableCell>Prisustvo</TableCell>
                    <TableCell>Vrsta prijave</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {prijave.map((prijava) => (
                    <TableRow key={prijava.zaposleni_id}>
                      <TableCell>
                        <Box sx={{ display: "flex", gap: 1 }}>
                          {!prijava.noShow && (
                            <Tooltip title="Generiši sertifikat">
                              <IconButton
                                color="success"
                                onClick={() =>
                                  handleOpenCertificateDialog(prijava)
                                }
                              >
                                <WorkspacePremiumIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                          {!prijava.transferredTo && (
                            <>
                              <Tooltip
                                title={
                                  prijava.noShow
                                    ? "Poništi „Nije došao“"
                                    : "Označi da nije došao"
                                }
                              >
                                <IconButton
                                  color="warning"
                                  onClick={() =>
                                    noShow.mutate({
                                      zaposleniId: prijava.zaposleni_id,
                                      seminarId,
                                      noShow: !prijava.noShow,
                                    })
                                  }
                                >
                                  {prijava.noShow ? (
                                    <PersonIcon />
                                  ) : (
                                    <PersonOffIcon />
                                  )}
                                </IconButton>
                              </Tooltip>
                              {prijava.noShow && (
                                <Tooltip title="Prebaci na drugi seminar">
                                  <IconButton
                                    color="primary"
                                    onClick={() => setTransferring(prijava)}
                                  >
                                    <EventRepeatIcon />
                                  </IconButton>
                                </Tooltip>
                              )}
                              <IconButton
                                color="error"
                                onClick={() =>
                                  onPrijavaDelete(
                                    prijava.zaposleni_id,
                                    seminarId,
                                  )
                                }
                              >
                                <DeleteIcon />
                              </IconButton>
                            </>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>{prijava.zaposleni_ime}</TableCell>
                      <TableCell>{prijava.zaposleni_prezime}</TableCell>
                      <TableCell>{prijava.zaposleni_email}</TableCell>
                      <TableCell>{prijava.zaposleni_telefon}</TableCell>
                      <TableCell>
                        {prijava.noShow ? (
                          <Chip
                            label="Nije došao"
                            color="warning"
                            size="small"
                          />
                        ) : (
                          prijava.prisustvo
                        )}
                        {prijava.transferredTo && (
                          <Typography variant="caption" display="block">
                            Prebačeno na {transferLabel(prijava.transferredTo)}
                          </Typography>
                        )}
                        {prijava.transferredFrom && (
                          <Typography variant="caption" display="block">
                            Prebačeno sa{" "}
                            {transferLabel(prijava.transferredFrom)}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{prijava.vrsta_prijave}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
      {transferring && (
        <TransferPrijavaDialog
          prijava={transferring}
          seminarId={seminarId}
          tipSeminara={tipSeminara}
          onClose={() => setTransferring(null)}
        />
      )}
      <CertificateNumberDialog
        open={selectedPrijava !== null}
        title="Za jedan sertifikat, postavi broj sertifikata"
        description={
          selectedPrijava
            ? `${getPrijavaFullName(selectedPrijava) || "Nepoznat korisnik"} - ${selectedPrijava.firma_naziv || "Nepoznata firma"}`
            : undefined
        }
        inputLabel="Broj sertifikata"
        alertMessages={dialogMessages}
        alertSeverity={dialogMessages.length > 0 ? "error" : "warning"}
        disableConfirm={Boolean(selectedWarning)}
        isSubmitting={generateSertifikati.isPending}
        nameField={{
          label: "Ime i prezime na sertifikatu",
          value: certificateName,
          onChange: (value) => {
            setCertificateName(value);
            clearErrors();
          },
        }}
        onClose={handleCloseCertificateDialog}
        onConfirm={handleGenerateSingleCertificate}
      />
    </>
  );
}
