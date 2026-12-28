import { UnfoldLess } from "@mui/icons-material";
import {
  Alert,
  Box,
  FormControl,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import {
  BEZ_BRENDA,
  BREND_LABELS,
  type SeminarQueryParams,
  type TipSeminaraFromDB,
} from "ied-shared";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import { useFetchBrendovi } from "../../hooks/useFetchData";
import MultiSelectAutocomplete from "../Autocomplete/MultiSelectAutocomplete";

export function ParametriPretrageSeminar({
  filters,
  setFilter,
}: {
  filters: SeminarQueryParams;
  setFilter: (change: Partial<SeminarQueryParams>) => void;
}) {
  const { data: tipoviSeminara, isLoading, isError } = useFetchTipoviSeminara();
  const { data: brendovi, isError: brendoviFailed } = useFetchBrendovi();

  return (
    <>
      <h1>Parametri Pretrage</h1>
      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Došlo je do greške prilikom učitavanja tipova seminara.
        </Alert>
      )}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={9} columns={12} container>
          <Grid size={4}>
            <TextField
              value={filters.naziv}
              onChange={(event) => setFilter({ naziv: event.target.value })}
              label="Naziv seminara"
              variant="outlined"
              fullWidth
            />
          </Grid>

          <Grid size={4}>
            <TextField
              value={filters.predavac}
              onChange={(event) => setFilter({ predavac: event.target.value })}
              label="Predavač"
              variant="outlined"
              fullWidth
            />
          </Grid>

          <Grid size={4}>
            <TextField
              value={filters.lokacija}
              onChange={(event) => setFilter({ lokacija: event.target.value })}
              label="Lokacija"
              variant="outlined"
              fullWidth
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
                isLoading ? "Učitavanje..." : "Izaberite tipove"
              }
            />
          </Grid>

          <Grid size={4}>
            <TextField
              select
              value={filters.brend ?? ""}
              onChange={({ target: { value } }) =>
                setFilter({
                  brend: (value || undefined) as SeminarQueryParams["brend"],
                })
              }
              label="Brend"
              error={brendoviFailed}
              helperText={brendoviFailed && "Greška pri učitavanju brendova."}
              fullWidth
              slotProps={{
                inputLabel: { shrink: true },
                select: { displayEmpty: true },
              }}
            >
              <MenuItem value="">Svi brendovi</MenuItem>
              {brendovi?.map(({ sifra }) => (
                <MenuItem key={sifra} value={sifra}>
                  {BREND_LABELS[sifra]}
                </MenuItem>
              ))}
              <MenuItem value={BEZ_BRENDA}>Bez brenda</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid size={3} columns={12} container alignItems="center">
          <FormControl fullWidth>
            <DatePicker
              format="yyyy/MM/dd"
              label="Početni datum"
              name="datumOd"
              value={filters.datumOd ?? null}
              onChange={(date) => setFilter({ datumOd: date ?? undefined })}
            />
            <Box display="flex" alignItems="center" justifyContent="center">
              <UnfoldLess />
            </Box>
            <DatePicker
              format="yyyy/MM/dd"
              label="Krajnji datum"
              name="datumDo"
              value={filters.datumDo ?? null}
              onChange={(date) => setFilter({ datumDo: date ?? undefined })}
            />
          </FormControl>
        </Grid>
      </Grid>
    </>
  );
}
