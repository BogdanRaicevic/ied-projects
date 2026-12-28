import {
  Alert,
  Autocomplete,
  Card,
  CardContent,
  CardHeader,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { BREND_LABELS, Brend, VALUTA_LABELS, VALUTA_VALUES } from "ied-shared";
import { Controller, useWatch } from "react-hook-form";
import { useFetchBrendovi } from "../../../hooks/useFetchData";
import { NumberField } from "../../Form/NumberField";
import { useRacunV2Form } from "../hooks/useRacunV2Form";

export function BrendSection() {
  const { control, setValue } = useRacunV2Form();
  const selectedBrend = useWatch({
    control,
    name: "brend",
    defaultValue: Brend.IED,
  });

  const { data: brendovi, isLoading, isError } = useFetchBrendovi();
  const brend = brendovi?.find(({ sifra }) => sifra === selectedBrend);
  const pdvObveznik = brend?.pdvObveznik ?? true;
  const tekuciRacuniOptions = brend?.tekuciRacuni ?? [];

  return (
    <Card variant="outlined">
      <CardHeader
        title="Brend"
        subheader="Osnovni podaci o brendu, tekućem računu i valuti prikaza."
      />
      <Divider />
      <CardContent>
        <Stack spacing={2.5}>
          {isError ? (
            <Alert severity="error">
              Greška pri učitavanju brendova. Pokušajte ponovo.
            </Alert>
          ) : null}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="brend"
                control={control}
                render={({ field, fieldState }) => (
                  <FormControl fullWidth error={!!fieldState.error}>
                    <InputLabel id="racun-v2-brend-label">Brend</InputLabel>
                    <Select
                      {...field}
                      labelId="racun-v2-brend-label"
                      label="Brend"
                      onChange={(event) => {
                        const nextValue = event.target.value as Brend;
                        field.onChange(nextValue);
                        setValue("tekuciRacun", "", {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        });
                      }}
                    >
                      {brendovi?.map(({ sifra }) => (
                        <MenuItem key={sifra} value={sifra}>
                          {BREND_LABELS[sifra]}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>
                      {fieldState.error?.message ??
                        "Promena brenda resetuje tekući račun."}
                    </FormHelperText>
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="tekuciRacun"
                control={control}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    loading={isLoading}
                    options={tekuciRacuniOptions}
                    value={field.value || null}
                    onChange={(_event, newValue) => {
                      field.onChange(newValue ?? "");
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Tekući račun"
                        onBlur={field.onBlur}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                    noOptionsText={
                      isLoading
                        ? "Učitavanje..."
                        : "Nema tekućih računa za izabrani brend"
                    }
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="valuta"
                control={control}
                render={({ field, fieldState }) => (
                  <FormControl fullWidth error={!!fieldState.error}>
                    <InputLabel id="racun-v2-valuta-label">Valuta</InputLabel>
                    <Select
                      {...field}
                      labelId="racun-v2-valuta-label"
                      label="Valuta"
                    >
                      {VALUTA_VALUES.map((value) => (
                        <MenuItem key={value} value={value}>
                          {VALUTA_LABELS[value]}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>
                      {fieldState.error?.message ??
                        "EUR je trenutno samo vizuelni scaffold do Phase 6."}
                    </FormHelperText>
                  </FormControl>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Controller
                name="pozivNaBroj"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    required
                    label="Poziv na broj"
                    error={!!fieldState.error}
                    helperText={
                      fieldState.error?.message ??
                      "Phase 1: ručni unos. Automatsko generisanje dolazi u Phase 2."
                    }
                  />
                )}
              />
            </Grid>

            {pdvObveznik ? (
              <Grid size={{ xs: 12, md: 4 }}>
                <Controller
                  name="defaultStopaPdv"
                  control={control}
                  render={({ field, fieldState }) => (
                    <NumberField
                      {...field}
                      fullWidth
                      label="Podrazumevana stopa PDV-a (za nove stavke)"
                      error={!!fieldState.error}
                      helperText={
                        fieldState.error?.message ??
                        "Menja samo podrazumevanu vrednost za nove stavke."
                      }
                      min={0}
                    />
                  )}
                />
              </Grid>
            ) : (
              <Grid size={{ xs: 12 }}>
                <Alert severity="info">
                  Izabrani brend nije PDV obveznik. Podrazumevana stopa PDV-a je
                  skrivena, a kalkulatori interno forsiraju 0%.
                </Alert>
              </Grid>
            )}
          </Grid>
        </Stack>
      </CardContent>
    </Card>
  );
}
