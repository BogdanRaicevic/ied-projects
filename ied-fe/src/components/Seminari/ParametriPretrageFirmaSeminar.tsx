import { UnfoldLess } from "@mui/icons-material";
import { Box, FormControl, Grid, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { min } from "date-fns";
import type {
  DelatnostFromDBType,
  FirmaSeminarSearchParams,
  RadnoMestoFromDBType,
  TipFirmeFromDBType,
  TipSeminaraFromDB,
} from "ied-shared";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import { useGetAllSeminari } from "../../hooks/seminar/useSeminarQueries";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import { useFetchPretragaData } from "../../hooks/useFetchData";
import AutocompleteMultiple from "../Autocomplete/Multiple";
import MultiSelectAutocomplete from "../Autocomplete/MultiSelectAutocomplete";

export default function ParametriPretrageFirmaSeminar({
  filters,
  setFilter,
}: {
  filters: FirmaSeminarSearchParams;
  setFilter: (change: Partial<FirmaSeminarSearchParams>) => void;
}) {
  const { delatnosti, tipoviFirme, velicineFirme } = useFetchPretragaData();
  const { data: radnaMesta } = useGetRadnaMesta();
  const { data: tipoviSeminara, isLoading } = useFetchTipoviSeminara();
  const { data: seminari } = useGetAllSeminari();
  const datumi = seminari?.flatMap((seminar) => seminar.datumi ?? []) ?? [];
  const firstDate = datumi.length > 0 ? min(datumi) : null;

  return (
    <Grid container spacing={2} sx={{ mb: 2 }}>
      <Grid size={9} columns={12} container spacing={3}>
        <Grid size={4}>
          <TextField
            value={filters.nazivFirme}
            onChange={(event) => setFilter({ nazivFirme: event.target.value })}
            fullWidth
            label="Naziv firme"
          />
        </Grid>
        <Grid size={4}>
          <TextField
            value={filters.nazivSeminara}
            onChange={(event) =>
              setFilter({ nazivSeminara: event.target.value })
            }
            fullWidth
            label="Naziv seminara"
          />
        </Grid>
        <Grid size={4}>
          <MultiSelectAutocomplete<TipFirmeFromDBType>
            labelKey="tip_firme"
            options={tipoviFirme || []}
            value={filters.tipFirme}
            onChange={(tipFirme) => setFilter({ tipFirme })}
            inputLabel="Tip Firme"
            inputPlaceholder=""
          />
        </Grid>
        <Grid size={4}>
          <MultiSelectAutocomplete<DelatnostFromDBType>
            labelKey="delatnost"
            options={delatnosti || []}
            value={filters.delatnost}
            onChange={(delatnost) => setFilter({ delatnost })}
            inputLabel="Delatnost firme"
            inputPlaceholder=""
          />
        </Grid>
        <Grid size={4}>
          <MultiSelectAutocomplete<RadnoMestoFromDBType>
            labelKey="radno_mesto"
            options={radnaMesta || []}
            value={filters.radnaMesta}
            onChange={(radnaMesta) => setFilter({ radnaMesta })}
            inputLabel="Radno mesto"
            inputPlaceholder=""
          />
        </Grid>
        <Grid size={4}>
          <AutocompleteMultiple
            placeholder="Veličina firme"
            data={velicineFirme}
            checkedValues={filters.velicineFirme}
            onCheckedChange={(velicineFirme) => setFilter({ velicineFirme })}
            id={"velicina-firme-fs"}
          />
        </Grid>
        <Grid size={4}>
          <TextField
            value={filters.predavac}
            onChange={(event) => setFilter({ predavac: event.target.value })}
            fullWidth
            label="Predavač"
          />
        </Grid>
        <Grid size={4}>
          <MultiSelectAutocomplete<TipSeminaraFromDB>
            labelKey="tipSeminara"
            options={tipoviSeminara || []}
            value={filters.tipSeminara}
            onChange={(tipSeminara) => setFilter({ tipSeminara })}
            inputLabel="Tip seminara"
            inputPlaceholder={
              isLoading ? "Učitavanje..." : "Izaberite tipove seminara"
            }
          />
        </Grid>
      </Grid>

      <Grid size={3} columns={12} container>
        <FormControl fullWidth>
          <DatePicker
            format="yyyy/MM/dd"
            label="Startni datum seminara"
            // No start date means from the first seminar, so show that date.
            value={filters.datumOd ?? firstDate}
            onChange={(date) => setFilter({ datumOd: date ?? undefined })}
            slotProps={{ textField: { fullWidth: true } }}
          />
          <Box display="flex" alignItems="center" justifyContent="center">
            <UnfoldLess />
          </Box>
          <DatePicker
            format="yyyy/MM/dd"
            label="Krajnji datum seminara"
            value={filters.datumDo ?? null}
            onChange={(date) => setFilter({ datumDo: date ?? undefined })}
            slotProps={{ textField: { fullWidth: true } }}
          />
        </FormControl>
      </Grid>
    </Grid>
  );
}
