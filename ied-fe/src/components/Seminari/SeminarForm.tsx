import { zodResolver } from "@hookform/resolvers/zod";
import {
  Autocomplete,
  Button,
  FormControl,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  BREND_LABELS,
  SeminarFormSchema,
  type SeminarFormType,
  type SeminarZodType,
} from "ied-shared";
import { useEffect } from "react";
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
import { useFetchBrendovi } from "../../hooks/useFetchData";
import { changedFields } from "../../utils/form";
import { NumberField } from "../Form/NumberField";

export default function SeminarForm({
  seminar,
  onDialogClose,
  onSuccess,
}: {
  seminar?: SeminarZodType;
  onDialogClose?: () => void;
  onSuccess?: (saved: SeminarZodType) => void;
}) {
  // Without brend, so it has to be picked.
  const defaultSeminarData: Omit<SeminarFormType, "brend"> = {
    naziv: "",
    predavac: "",
    lokacija: "",
    offlineCena: 0,
    onlineCena: 0,
    datumi: [new Date()],
    detalji: "",
    tipSeminara: "",
  };

  const toFormValues = (saved: SeminarZodType) => ({
    ...defaultSeminarData,
    ...saved,
    datumi: saved.datumi?.map((datum) => new Date(datum)) ?? [],
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, dirtyFields, isDirty },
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

  const createSeminarMutation = useCreateSeminarMutation();
  const updateSeminarMutation = useUpdateSeminarMutation();
  const isPending =
    createSeminarMutation.isPending || updateSeminarMutation.isPending;

  const { data: tipoviSeminara } = useFetchTipoviSeminara();
  const { data: brendovi, isError: brendoviFailed } = useFetchBrendovi();

  useEffect(() => {
    // The seminar also reloads when a prijava changes, so keep unsaved changes.
    if (isDirty) return;
    if (seminar) {
      reset(toFormValues(seminar));
    } else {
      reset(defaultSeminarData);
    }
  }, [seminar, reset]);

  const handleSaved = (saved: SeminarZodType) => {
    onDialogClose?.();
    onSuccess?.(saved);
  };

  const onSubmit: SubmitHandler<SeminarFormType> = (data) => {
    if (seminar?._id) {
      updateSeminarMutation.mutate(
        { id: seminar._id, changes: changedFields(data, dirtyFields) },
        {
          onSuccess: (saved) => {
            reset(toFormValues(saved)); // the BE saves a cleared tip as "nema"
            handleSaved(saved);
          },
        },
      );
    } else {
      createSeminarMutation.mutate(data, { onSuccess: handleSaved });
    }
  };

  return (
    <Grid
      container
      spacing={2}
      component="form"
      inert={isPending} // the save ends with a reset, which would erase text typed meanwhile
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

      <Grid size={3}>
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
                  sx={{ m: 1 }}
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

      <Grid size={3}>
        <Controller
          name="brend"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              value={field.value ?? ""}
              sx={{ m: 1 }}
              label="Brend"
              error={!!errors.brend || brendoviFailed}
              helperText={
                brendoviFailed
                  ? "Greška pri učitavanju brendova."
                  : errors.brend?.message
              }
              fullWidth
            >
              {brendovi?.map(({ sifra }) => (
                <MenuItem key={sifra} value={sifra}>
                  {BREND_LABELS[sifra]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Grid>

      {datumi.map((_, index) => (
        // Not the date: a new key on every typed digit would lose the focus.
        <Grid size={3} key={index}>
          <FormControl fullWidth sx={{ m: 1 }}>
            <Controller
              name={`datumi.${index}`}
              control={control}
              render={({ field, fieldState }) => (
                <DatePicker
                  label={`Datum održavanja ${index + 1}`}
                  value={field.value ? new Date(field.value) : null}
                  onChange={(date) => {
                    if (date === null) {
                      return;
                    }
                    field.onChange(date);
                  }}
                  slotProps={{
                    textField: { helperText: fieldState.error?.message },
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
        {isPending ? "Čuvanje..." : "Sačuvaj"}
      </Button>
    </Grid>
  );
}
