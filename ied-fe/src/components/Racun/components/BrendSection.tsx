import {
  Alert,
  Autocomplete,
  Box,
  Grid,
  Paper,
  TextField,
} from "@mui/material";
import { useMemo } from "react";
import { useFetchBrendovi } from "../../../hooks/useFetchData";
import SelectBrend from "../SelectBrend";
import { useRacunStore } from "../store/useRacunStore";

export const BrendSection = () => {
  const selectedBrend = useRacunStore((state) => state.racunData.brend);
  const tekuciRacun = useRacunStore((state) => state.racunData.tekuciRacun);
  const updateField = useRacunStore((state) => state.updateField);

  const { data: allBrendoviData, isLoading, isError } = useFetchBrendovi();

  const currentBrendData = useMemo(() => {
    if (isLoading || !allBrendoviData || !selectedBrend) {
      return null;
    }

    return allBrendoviData?.find((f) => f.sifra === selectedBrend);
  }, [selectedBrend, isLoading, allBrendoviData]);

  const tekuciRacuniOptions = currentBrendData?.tekuciRacuni || [];

  if (isLoading) {
    return <div>Loading Firma data...</div>;
  }

  if (isError) {
    return <Alert severity="error">Greška pri učitavanju brendova</Alert>;
  }

  return (
    <Grid sx={{ mt: 3, mb: 3 }} component={Paper} size={12} container>
      <Grid size={7}>
        <Box sx={{ padding: "1rem" }}>
          <Autocomplete
            fullWidth
            options={tekuciRacuniOptions}
            value={tekuciRacun || null}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="filled"
                label="Tekući račun"
                sx={{ mb: 2 }}
              />
            )}
            onChange={(_, newValue) => {
              updateField("tekuciRacun", newValue || "");
            }}
          />
        </Box>
      </Grid>
      <Grid size={5}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
            p: 1,
          }}
        >
          <SelectBrend />
        </Box>
      </Grid>
    </Grid>
  );
};
