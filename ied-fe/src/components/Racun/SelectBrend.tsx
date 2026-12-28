import {
  FormControl,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Tooltip,
} from "@mui/material";
import { BREND_LABELS, Brend, type BrendType } from "ied-shared";
import { useEffect } from "react";
import { useFetchBrendovi } from "../../hooks/useFetchData";
import bsLogo from "../../images/bs-logo.png";
import iedLogo from "../../images/ied-logo.png";
import permanentLogo from "../../images/permanent-logo.png";
import { useRacunStore } from "./store/useRacunStore";

const LOGOS: Record<Brend, string> = {
  [Brend.IED]: iedLogo,
  [Brend.PERMANENT]: permanentLogo,
  [Brend.BS]: bsLogo,
};

export const selectBrend = (brend: BrendType) => {
  const { updateField } = useRacunStore.getState();
  updateField("brend", brend.sifra);
  updateField("tekuciRacun", "");
  updateField("stopaPdv", brend.pdvObveznik ? 20 : 0);
};

export default function SelectBrend() {
  const { data: brendovi = [] } = useFetchBrendovi();
  const selectedBrend = useRacunStore((state) => state.racunData.brend);
  const pozivNaBroj = useRacunStore((state) => state.racunData.pozivNaBroj);

  const isDisabled = !!pozivNaBroj && pozivNaBroj !== "";

  // The store starts on IED; a server without IED in its database (only BS)
  // switches a new račun to its first brend.
  useEffect(() => {
    const [first] = brendovi;
    if (
      first &&
      !isDisabled &&
      !brendovi.some(({ sifra }) => sifra === selectedBrend)
    ) {
      selectBrend(first);
    }
  }, [brendovi, isDisabled, selectedBrend]);

  const handleChange = (event: SelectChangeEvent<string>) => {
    const brend = brendovi.find(({ sifra }) => sifra === event.target.value);
    if (brend) {
      selectBrend(brend);
    }
  };

  return (
    <FormControl fullWidth sx={{ mb: 2 }}>
      <Tooltip
        title={
          isDisabled
            ? "Brend se ne može promeniti nakon što je poziv na broj generisan"
            : ""
        }
        arrow
        placement="top"
      >
        <Select
          sx={{ maxWidth: 300, maxHeight: 70 }}
          value={selectedBrend}
          onChange={handleChange}
          disabled={isDisabled}
          variant={isDisabled ? "filled" : "outlined"}
        >
          {brendovi.map(({ sifra }) => (
            <MenuItem key={sifra} value={sifra}>
              <img
                src={LOGOS[sifra]}
                alt={BREND_LABELS[sifra]}
                style={{ maxWidth: "200px", width: "100%" }}
              />
            </MenuItem>
          ))}
        </Select>
      </Tooltip>
    </FormControl>
  );
}
