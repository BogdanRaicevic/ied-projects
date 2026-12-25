import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Button,
  FormControl,
  Grid,
  Snackbar,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  SeminarFormSchema,
  type SeminarFormType,
  type SeminarZodType,
} from "ied-shared";
import { useEffect, useState } from "react";
import {
  Controller,
  type SubmitHandler,
  useForm,
  useWatch,
} from "react-hook-form";
import type { z } from "zod";
import {
  useCreateSeminarMutation,
  useUpdateSeminarMutation,
} from "../../hooks/seminar/useSeminarMutations";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import { changedFields } from "../../utils/form";
import { NumberField } from "../Form/NumberField";

export default function SeminarForm({
  seminar,
  onDialogClose,
  onSuccess,
}: {
  seminar?: SeminarZodType;
  onDialogClose?: () => void;
  onSuccess?: () => void;
}) {
  const defaultSeminarData: SeminarFormType = {
    naziv: "",
    predavac: "",
    lokacija: "",
    offlineCena: 0,
    onlineCena: 0,
    datumi: [new Date()],
    detalji: "",
    tipSeminara: "",
  };

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm<z.input<typeof SeminarFormSchema>, unknown, SeminarFormType>({
    defaultValues: {
      ...defaultSeminarData,
      ...seminar, // Merge with existing seminar data if provided
      datumi: seminar?.datumi?.map((datum) => new Date(datum) ?? new Date()),
    },
    resolver: zodResolver(SeminarFormSchema),
  });

  const datumi = useWatch({ control, name: "datumi" }) ?? [];

  if (Object.keys(errors).length > 0) {
    console.error("errors", errors);
  }

  const [alertOpen, setAlertOpen] = useState(false);
  const [alertSeverity, setAlertSeverity] = useState<"success" | "error">(
    "success",
  );
  const [alertMessage, setAlertMessage] = useState("");

  const createSeminarMutation = useCreateSeminarMutation();
  const updateSeminarMutation = useUpdateSeminarMutation();
  const isPending =
    createSeminarMutation.isPending || updateSeminarMutation.isPending;

  const { data: tipoviSeminara } = useFetchTipoviSeminara();

  useEffect(() => {
    // Reset form if the seminar prop changes (e.g., when opening dialog for different seminar)
    if (seminar) {
      reset({
        ...defaultSeminarData,
        ...seminar,
        datumi: seminar.datumi?.map((datum) => new Date(datum)) ?? [],
      });
    } else {
      reset(defaultSeminarData);
    }
  }, [seminar, reset]);

  const onSubmit: SubmitHandler<SeminarFormType> = async (data) => {
    try {
      if (seminar?._id) {
        await updateSeminarMutation.mutateAsync({
          id: seminar._id,
          changes: changedFields(data, dirtyFields),
        });
        setAlertMessage("Uspešno izmenjen seminar");
      } else {
        await createSeminarMutation.mutateAsync(data);
        setAlertMessage("Uspešno kreiran seminar");
      }

      setAlertSeverity("success");
      setAlertOpen(true);
      // TODO: Fix missing snackbar because of dialog unmount
      onDialogClose?.();
      onSuccess?.();
    } catch (_error) {
      console.error("Failed to save seminar:", _error);
      setAlertSeverity("error");
      setAlertMessage("Greška prilikom čuvanja seminara");
      setAlertOpen(true);
    }
  };

  return (
    <>
      <h1>{seminar?._id ? "Izmeni" : "Kreiraj"} seminar</h1>
      <Grid
        container
        spacing={2}
        component="form"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Grid size={3}>
          <Controller
            name="naziv"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                sx={{ m: 1 }}
                label="Naziv seminara"
                placeholder="Naziv seminara"
                error={!!errors.naziv}
                helperText={errors.naziv ? errors.naziv.message : ""}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={3}>
          <Controller
            name="predavac"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                sx={{ m: 1 }}
                label="Predavač"
                placeholder="Predavač"
                error={!!errors.predavac}
                helperText={errors.predavac?.message}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={3}>
          <Controller
            name="lokacija"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                sx={{ m: 1 }}
                label="Lokacija"
                placeholder="Mesto održavanja"
                error={!!errors.lokacija}
                helperText={errors.lokacija?.message}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={3}>
          <Controller
            name="offlineCena"
            control={control}
            render={({ field }) => (
              <NumberField
                {...field}
                label="Offline cena"
                name="offlineCena"
                sx={{ m: 1 }}
                startAdornment="RSD"
                error={!!errors.offlineCena}
                helperText={errors.offlineCena?.message}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={3}>
          <Controller
            name="onlineCena"
            control={control}
            render={({ field }) => (
              <NumberField
                {...field}
                label="Online cena"
                name="onlineCena"
                sx={{ m: 1 }}
                startAdornment="RSD"
                error={!!errors.onlineCena}
                helperText={errors.onlineCena?.message}
                fullWidth
              />
            )}
          />
        </Grid>

        <Grid size={3} sx={{ m: 1 }}>
          <Controller
            name="tipSeminara"
            control={control}
            render={({ field }) => (
              <Autocomplete
                options={tipoviSeminara || []}
                getOptionLabel={(option) => option.tipSeminara}
                value={
                  tipoviSeminara?.find((tip) => tip._id === field.value) || null
                }
                onChange={(_event, newValue) => {
                  field.onChange(newValue?._id || "");
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tip Seminara"
                    placeholder="Izaberite tip seminara"
                    error={!!errors.tipSeminara}
                    helperText={errors.tipSeminara?.message}
                  />
                )}
              />
            )}
          />
        </Grid>

        {datumi.map((datum, index) => (
          <Grid size={3} key={datum?.toString() ?? `datum-${index}`}>
            <FormControl fullWidth sx={{ m: 1 }}>
              <Controller
                name={`datumi.${index}`}
                control={control}
                render={({ field }) => (
                  <DatePicker
                    format="yyyy-MM-dd"
                    label={`Datum održavanja ${index + 1}`}
                    value={field.value ? new Date(field.value) : null}
                    onChange={(date) => {
                      if (date === null) {
                        return;
                      }
                      field.onChange(date);
                    }}
                  />
                )}
              />
              {datumi.length > 1 ? (
                <Button
                  color="error"
                  onClick={() =>
                    setValue(
                      "datumi",
                      datumi.filter((_, dateIndex) => dateIndex !== index),
                      { shouldDirty: true },
                    )
                  }
                >
                  Ukloni datum
                </Button>
              ) : null}
            </FormControl>
          </Grid>
        ))}

        <Grid size={3}>
          <Button
            sx={{ m: 1 }}
            variant="outlined"
            onClick={() =>
              setValue("datumi", [...datumi, new Date()], { shouldDirty: true })
            }
          >
            Dodaj datum
          </Button>
        </Grid>

        <Grid size={12}>
          <Controller
            name="detalji"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={4}
                label="Detalji seminara"
                sx={{ m: 1 }}
                name="detalji"
                error={!!errors.detalji}
                helperText={errors.detalji?.message}
              />
            )}
          />
        </Grid>

        <Button
          sx={{ m: 1 }}
          size="large"
          variant="contained"
          color="primary"
          type="submit"
          disabled={isPending}
        >
          {isPending
            ? "Čuvanje..."
            : (seminar?._id ? "Izmeni" : "Kreiraj") + " seminar"}
        </Button>
        <Snackbar
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          open={alertOpen}
          autoHideDuration={6000}
          onClose={() => setAlertOpen(false)}
        >
          <Alert severity={alertSeverity} onClose={() => setAlertOpen(false)}>
            {alertMessage}
          </Alert>
        </Snackbar>
      </Grid>
    </>
  );
}
