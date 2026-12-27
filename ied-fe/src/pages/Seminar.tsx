import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { sumBy } from "es-toolkit";
import { useNavigate, useParams } from "react-router-dom";
import NotFound from "../components/NotFound";
import FirmaSeminarCharts from "../components/Seminari/FirmaSeminarCharts";
import SeminarForm from "../components/Seminari/SeminarForm";
import SeminariTableActionCell from "../components/Seminari/SeminariTableActionCell";
import SeminarSubTable from "../components/Seminari/SeminarSubTable";
import { useGetSeminar } from "../hooks/seminar/useSeminarQueries";
import { getErrorMessage } from "../queryClient";
import { isNotFound } from "../utils/isNotFound";
import { ucesniciPoFirmi } from "../utils/zarada";

export default function Seminar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: seminar, isError, error } = useGetSeminar(id);

  // Without an id this page creates a new seminar.
  if (!id) {
    return (
      <>
        <h1>Novi seminar</h1>
        <SeminarForm onSuccess={({ _id }) => navigate(`/seminar/${_id}`)} />
      </>
    );
  }

  if (isNotFound(id, error)) {
    return (
      <NotFound
        title="Seminar nije pronađen"
        backTo="/seminari"
        backLabel="Svi seminari"
      />
    );
  }

  if (!seminar) {
    return isError ? (
      <Alert severity="error" sx={{ mt: 4 }}>
        {getErrorMessage(error)}
      </Alert>
    ) : (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const firme = ucesniciPoFirmi(seminar);
  const bezCene = sumBy(
    firme,
    (f) =>
      (f.onlineCena ? 0 : f.onlineUcesnici) +
      (f.offlineCena ? 0 : f.offlineUcesnici),
  );

  return (
    <Stack spacing={4} sx={{ mb: 4 }}>
      <div>
        <h1>Seminar: {seminar.naziv}</h1>
        {isError && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Podaci o seminaru nisu osveženi. Sačuvajte izmene i osvežite
            stranicu.
          </Alert>
        )}
        <SeminariTableActionCell
          asButtons
          seminar={seminar}
          onDeleted={() => navigate("/seminari")}
        />
      </div>

      <SeminarForm
        key={id} // unsaved changes must not carry over to another seminar
        seminar={seminar}
      />

      <div>
        <Typography variant="h5" component="h2" gutterBottom>
          Zarada
        </Typography>
        {bezCene > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Broj učesnika bez cene za njihov način prisustva: {bezCene}.
            Računaju se kao 0 RSD.
          </Alert>
        )}
        <FirmaSeminarCharts data={firme} />
      </div>

      <div>
        <Typography variant="h5" component="h2" gutterBottom>
          Prijave
        </Typography>
        {seminar.prijave.length > 0 ? (
          <SeminarSubTable seminar={seminar} />
        ) : (
          "Nema prijava za ovaj seminar."
        )}
      </div>
    </Stack>
  );
}
