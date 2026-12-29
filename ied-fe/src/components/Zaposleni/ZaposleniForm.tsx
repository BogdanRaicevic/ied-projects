import { zodResolver } from "@hookform/resolvers/zod";
import {
  Autocomplete,
  Box,
  Button,
  TextField,
  Typography,
} from "@mui/material";
import { isNil, omitBy } from "es-toolkit";
import {
  MAILING_STATUS,
  ZaposleniSchema,
  type ZaposleniType,
} from "ied-shared";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { useEmailSuppression } from "../../hooks/firma/useEmailSuppression";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import { changedFields } from "../../utils/form";
import MailingListSwitch from "../MailingListSwitch";

type ZaposleniFormProps = {
  zaposleni?: ZaposleniType;
  onSubmit: (zaposleniData: Partial<ZaposleniType>) => void;
  isSaving: boolean;
};

export function ZaposleniForm({
  zaposleni,
  onSubmit,
  isSaving,
}: ZaposleniFormProps) {
  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, dirtyFields },
  } = useForm<z.input<typeof ZaposleniSchema>, unknown, ZaposleniType>({
    resolver: zodResolver(ZaposleniSchema),
    defaultValues: {
      ime: "",
      prezime: "",
      e_mail: "",
      telefon: "",
      radno_mesto: "",
      komentar: "",
      // Old records have null fields, which the schema refuses.
      ...omitBy(zaposleni ?? {}, isNil),
      mailing_status: zaposleni?.mailing_status ?? MAILING_STATUS.SUBSCRIBED,
    },
  });

  const handleDodajZaposlenog = (data: ZaposleniType) =>
    onSubmit(
      zaposleni?._id
        ? { _id: zaposleni._id, ...changedFields(data, dirtyFields) }
        : data,
    );

  const onError = (errors: any, e: any) => {
    console.error("Zaposleni form errors: ", errors, e);
  };

  const { data: radnaMesta, isLoading: isRadnaMestaLoading } =
    useGetRadnaMesta();
  const mailingStatus = watch("mailing_status") ?? MAILING_STATUS.SUBSCRIBED;
  const email = watch("e_mail");

  const {
    suppressionWarning,
    handleMailingListChange,
    isPending: isMailingStatusPending,
    withEmailBlur,
  } = useEmailSuppression(email, mailingStatus, setValue);

  useEffect(() => {
    if (zaposleni?.e_mail) {
      trigger("e_mail");
    }
  }, [zaposleni?.e_mail, trigger]);

  return (
    <Box component="form">
      <MailingListSwitch
        status={mailingStatus}
        hasEmail={Boolean(email)}
        isPending={isMailingStatusPending}
        onChange={handleMailingListChange}
      />
      <TextField
        {...register("ime")}
        sx={{ m: 1 }}
        label="Ime"
        variant="outlined"
        error={Boolean(errors.ime)}
        helperText={errors.ime?.message}
      />
      <TextField
        {...register("prezime")}
        sx={{ m: 1 }}
        label="Prezime"
        variant="outlined"
        error={Boolean(errors.prezime)}
        helperText={errors.prezime?.message}
      />
      <TextField
        {...register("e_mail")}
        sx={{ m: 1 }}
        label="Email"
        variant="outlined"
        error={Boolean(errors.e_mail)}
        helperText={
          errors.e_mail?.message ? (
            errors.e_mail.message
          ) : suppressionWarning ? (
            <Typography component="span" variant="caption" color="warning.main">
              {suppressionWarning}
            </Typography>
          ) : null
        }
        onBlur={withEmailBlur(register("e_mail").onBlur)}
      />

      <TextField
        {...register("telefon")}
        sx={{ m: 1 }}
        label="Telefon"
        variant="outlined"
        error={Boolean(errors.telefon)}
        helperText={errors.telefon?.message}
      />

      <TextField
        {...register("komentar")}
        sx={{ m: 1, width: "100%" }}
        label="Komentari"
        multiline
        rows={4}
        error={Boolean(errors.komentar)}
        helperText={errors.komentar?.message}
      ></TextField>

      <Box sx={{ m: 1, width: "100%" }}>
        {isRadnaMestaLoading ? (
          <TextField
            disabled
            fullWidth
            label="Radno mesto"
            value="Učitavanje..."
          />
        ) : (
          <Controller
            name="radno_mesto"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={radnaMesta || []}
                getOptionLabel={(option) => option.radno_mesto}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
                renderInput={(params) => (
                  <TextField {...params} label="Radno mesto" />
                )}
                onChange={(_event, newValue) => {
                  field.onChange(newValue?._id ?? "");
                }}
                value={radnaMesta?.find((rm) => rm._id === field.value) ?? null}
              />
            )}
          />
        )}
      </Box>
      <Button
        onClick={handleSubmit(handleDodajZaposlenog, onError)}
        disabled={isSaving}
        sx={{ m: 1 }}
        variant="contained"
        type="submit"
      >
        Sačuvaj zaposlenog
      </Button>
    </Box>
  );
}
