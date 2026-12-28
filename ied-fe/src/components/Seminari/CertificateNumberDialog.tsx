import {
  Alert,
  type AlertColor,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { blue, green, purple } from "@mui/material/colors";
import { BREND_LABELS, Brend } from "ied-shared";
import { useEffect, useState } from "react";
import { useFetchBrendovi } from "../../hooks/useFetchData";

// The hues used in the Računi search, dark enough for white text.
const BREND_COLORS: Record<Brend, string> = {
  [Brend.IED]: blue[800],
  [Brend.PERMANENT]: purple[800],
  [Brend.BS]: green[800],
};

export type CertificateDialogSubmitValues = {
  certificateNumber: number;
  brend: Brend;
};

type CertificateNumberDialogProps = {
  open: boolean;
  title: string;
  inputLabel: string;
  brend: Brend | undefined;
  description?: string;
  alertMessages?: string[];
  alertSeverity?: AlertColor;
  confirmLabel?: string;
  disableConfirm?: boolean;
  isSubmitting?: boolean;
  nameField?: {
    label: string;
    value: string;
    onChange: (value: string) => void;
  };
  onClose: () => void;
  onConfirm: (values: CertificateDialogSubmitValues) => Promise<void> | void;
};

export default function CertificateNumberDialog({
  open,
  title,
  inputLabel,
  brend,
  description,
  alertMessages = [],
  alertSeverity = "warning",
  confirmLabel = "Generiši",
  disableConfirm = false,
  isSubmitting = false,
  nameField,
  onClose,
  onConfirm,
}: CertificateNumberDialogProps) {
  const [certificateNumber, setCertificateNumber] = useState("");
  const [inputError, setInputError] = useState("");
  const { data: brendovi, isError: brendoviFailed } = useFetchBrendovi();

  useEffect(() => {
    if (open) {
      setCertificateNumber("");
      setInputError("");
    }
  }, [open]);

  const handleConfirm = async () => {
    if (!brend) {
      return;
    }

    const parsedValue = Number.parseInt(certificateNumber.trim(), 10);

    if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
      setInputError("Broj sertifikata mora biti pozitivan ceo broj.");
      return;
    }

    setInputError("");
    await onConfirm({
      certificateNumber: parsedValue,
      brend,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {description ? (
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          ) : null}

          {alertMessages.length > 0 ? (
            <Alert severity={alertSeverity}>
              <Box component="ul" sx={{ m: 0, pl: 2 }}>
                {alertMessages.map((message) => (
                  <Typography key={message} component="li" variant="body2">
                    {message}
                  </Typography>
                ))}
              </Box>
            </Alert>
          ) : null}

          <Box>
            <ToggleButtonGroup
              aria-label="Brend"
              value={brend ?? null}
              disabled
              fullWidth
            >
              {brendovi?.map(({ sifra }) => (
                <ToggleButton
                  key={sifra}
                  value={sifra}
                  sx={{
                    "&.Mui-selected.Mui-disabled": {
                      backgroundColor: BREND_COLORS[sifra],
                      color: "common.white",
                      fontWeight: "bold",
                    },
                  }}
                >
                  {BREND_LABELS[sifra]}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            {brend ? (
              <Typography variant="caption" color="text.secondary">
                Brend seminara. Menja se u izmeni seminara.
              </Typography>
            ) : (
              <Alert severity="error" sx={{ mt: 1 }}>
                Seminar nema brend. Izaberite ga u izmeni seminara.
              </Alert>
            )}
            {brendoviFailed && (
              <Alert severity="error" sx={{ mt: 1 }}>
                Greška pri učitavanju brendova.
              </Alert>
            )}
          </Box>

          {nameField ? (
            <TextField
              fullWidth
              label={nameField.label}
              value={nameField.value}
              onChange={(event) => nameField.onChange(event.target.value)}
              disabled={isSubmitting}
            />
          ) : null}

          <TextField
            autoFocus
            fullWidth
            type="number"
            label={inputLabel}
            value={certificateNumber}
            onChange={(event) => setCertificateNumber(event.target.value)}
            error={Boolean(inputError)}
            helperText={inputError}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
            disabled={isSubmitting}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          variant="outlined"
          color="error"
          disabled={isSubmitting}
        >
          Odustani
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="success"
          disabled={!brend || disableConfirm || isSubmitting}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
