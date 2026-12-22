import {
  Alert,
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
} from "@mui/material";
import axios from "axios";
import { format, startOfToday } from "date-fns";
import type { PrijavaZodType, SeminarZodType } from "ied-shared";
import { useState } from "react";
import { useTransferPrijavaMutation } from "../../hooks/seminar/useSeminarMutations";
import { useSearchSeminari } from "../../hooks/seminar/useSeminarQueries";
import { getPrijavaFullName } from "../../utils/certificate";

type Props = {
  prijava: PrijavaZodType;
  seminarId: string;
  tipSeminara: SeminarZodType["tipSeminara"];
  onClose: () => void;
};

export default function TransferPrijavaDialog({
  prijava,
  seminarId,
  tipSeminara,
  onClose,
}: Props) {
  const transfer = useTransferPrijavaMutation();
  const [selected, setSelected] = useState<SeminarZodType | null>(null);
  const [prisustvo, setPrisustvo] = useState(prijava.prisustvo);
  const { data, isLoading, isError } = useSearchSeminari({
    pageIndex: 0,
    pageSize: 100,
    queryParameters: {
      naziv: "",
      lokacija: "",
      predavac: "",
      tipSeminara: [],
      datumOd: startOfToday(),
    },
  });

  const isSameTip = (seminar: SeminarZodType) =>
    Boolean(tipSeminara) && seminar.tipSeminara === tipSeminara;
  // The search returns the latest first; staff want the nearest date first.
  const upcoming = (data?.seminari ?? [])
    .filter((seminar) => seminar._id !== seminarId)
    .reverse();
  const options = [
    ...upcoming.filter(isSameTip),
    ...upcoming.filter((seminar) => !isSameTip(seminar)),
  ];

  const onTransfer = () => {
    if (!selected?._id) return;
    transfer.mutate(
      {
        zaposleniId: prijava.zaposleni_id,
        fromId: seminarId,
        toId: selected._id,
        prisustvo,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Prebaci na drugi seminar: {getPrijavaFullName(prijava)}
      </DialogTitle>
      <DialogContent>
        <Autocomplete
          sx={{ mt: 1 }}
          options={options}
          loading={isLoading}
          loadingText="Učitavanje..."
          noOptionsText="Nema budućih seminara"
          groupBy={(seminar) =>
            isSameTip(seminar) ? "Isti tip seminara" : "Ostali seminari"
          }
          getOptionLabel={(seminar) =>
            `${seminar.datumi.map((datum) => format(new Date(datum), "dd.MM.yyyy")).join(", ")} - ${seminar.naziv}`
          }
          getOptionKey={(seminar) => seminar._id ?? ""}
          isOptionEqualToValue={(a, b) => a._id === b._id}
          value={selected}
          onChange={(_event, value) => setSelected(value)}
          renderInput={(params) => (
            <TextField {...params} label="Novi seminar" autoFocus />
          )}
        />
        <RadioGroup
          row
          aria-label="Prisustvo"
          sx={{ mt: 1 }}
          value={prisustvo}
          onChange={(event) =>
            setPrisustvo(event.target.value as PrijavaZodType["prisustvo"])
          }
        >
          <FormControlLabel value="online" control={<Radio />} label="Online" />
          <FormControlLabel
            value="offline"
            control={<Radio />}
            label="Offline"
          />
        </RadioGroup>
        {isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Greška pri učitavanju seminara.
          </Alert>
        )}
        {transfer.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {(axios.isAxiosError(transfer.error) &&
              transfer.error.response?.status === 409 &&
              transfer.error.response.data?.message) ||
              "Prebacivanje nije uspelo. Osvežite stranicu i pokušajte ponovo."}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Odustani</Button>
        <Button
          variant="contained"
          disabled={!selected || transfer.isPending}
          onClick={onTransfer}
        >
          Prebaci
        </Button>
      </DialogActions>
    </Dialog>
  );
}
