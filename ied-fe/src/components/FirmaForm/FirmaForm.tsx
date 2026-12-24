import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  colors,
  Divider,
  FormControl,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { differenceInCalendarDays, formatDate, isToday } from "date-fns";
import { isNil, pickBy } from "es-toolkit";
import {
  ContactTypes,
  FirmaFormSchema,
  type FirmaType,
  MAILING_STATUS,
  type ZaposleniType,
} from "ied-shared";
import { Activity, type FC, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { useEmailSuppression } from "../../hooks/firma/useEmailSuppression";
import {
  useAddLastContact,
  useCreateNewFirma,
  useDeleteFirma,
  useUpdateFirma,
} from "../../hooks/firma/useFirmaMutations";
import { useGetMesta } from "../../hooks/mesto/useMestoQueries";
import { useFetchPretragaData } from "../../hooks/useFetchData";
import {
  type InputTypes,
  InputTypesSchema,
  type Metadata,
} from "../../schemas/metadata";
import { keepAddedLines } from "../../utils/komentar";
import AutocompleteSingle from "../Autocomplete/Single";
import KontaktKomentarDialog from "../Dialogs/KontaktKomentarDialog";
import MailingListSwitch from "../MailingListSwitch";
import { firmaFormMetadata } from "./firmaFormMetadata";

type FirmaFormProps = {
  inputCompany: FirmaType;
};

type FirmaFormInput = z.input<typeof FirmaFormSchema>;
type FirmaFormOutput = z.output<typeof FirmaFormSchema>;

export const FirmaForm: FC<FirmaFormProps> = ({ inputCompany }) => {
  const {
    register,
    formState: { errors, dirtyFields },
    handleSubmit,
    reset,
    watch,
    setValue,
    trigger,
    getValues,
    getFieldState,
    resetField,
  } = useForm<FirmaFormInput, unknown, FirmaFormOutput>({
    resolver: zodResolver(FirmaFormSchema),
    defaultValues: inputCompany,
  });

  const { tipoviFirme, velicineFirme, stanjaFirme, delatnosti } =
    useFetchPretragaData();

  const { data: mesta } = useGetMesta();

  const isEditing = !!inputCompany?._id;
  const currentFirmaId = inputCompany?._id || null;

  const createFirmaMutation = useCreateNewFirma();
  const updateFirmaMutation = useUpdateFirma(currentFirmaId);
  const deleteFirmaMutation = useDeleteFirma(currentFirmaId);
  const updateLastContactMutation = useAddLastContact(currentFirmaId);

  const [isKontaktDialogOpen, setIsKontaktDialogOpen] = useState(false);

  const isSubmitting =
    createFirmaMutation.isPending || updateFirmaMutation.isPending;

  // The last komentar known to be on the server.
  const loadedKomentar = useRef(inputCompany.komentar ?? "");

  // The firma also reloads when a zaposleni is saved, so keep unsaved changes.
  useEffect(() => {
    const before = loadedKomentar.current;
    const after = inputCompany.komentar ?? "";
    loadedKomentar.current = after;

    const shownStatus = getValues("mailing_status");
    reset(inputCompany, { keepDirtyValues: true });
    // The server's status belongs to the saved email, not to the typed one.
    if (getFieldState("e_mail").isDirty) {
      setValue("mailing_status", shownStatus);
    }
    if (getFieldState("komentar").isDirty) {
      const typed = getValues("komentar") ?? "";
      setValue("komentar", keepAddedLines(typed, before, after), {
        shouldDirty: true,
      });
    }
    if (inputCompany?.e_mail) {
      trigger("e_mail");
    }
  }, [inputCompany, reset, trigger, getFieldState, getValues, setValue]);

  const onError = (errors: any) => {
    console.error("Form validation errors:", errors);
  };

  const onSubmit = (data: FirmaFormOutput) => {
    if (isEditing) {
      // Sending an unchanged field would overwrite a colleague's newer value.
      const changed = pickBy(data, (_value, key) => Boolean(dirtyFields[key]));

      updateFirmaMutation.mutate(changed, {
        onSuccess: (savedCompany) => {
          loadedKomentar.current = savedCompany.komentar ?? "";
          reset(savedCompany);
        },
      });
    } else {
      // No ID, so we are creating a new firma
      createFirmaMutation.mutate(data, {
        onSuccess: (savedCompany) => {
          reset(savedCompany);
        },
      });
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Da li ste sigurni da želite da obrišete firmu?",
    );
    if (confirmed) {
      deleteFirmaMutation.mutate(undefined, {
        onSuccess: () => {
          console.log("Firma successfully deleted and navigated.");
        },
        onError: (error) => {
          // The component's main error alert will already show this.
          console.error("Failed to delete firma:", error);
        },
      });
    }
  };

  const handleKontaktConfirm = (
    text: string,
    selectedZaposleni: ZaposleniType | null,
  ) => {
    // A double click lands while the dialog is closing and would add the line twice.
    if (!isKontaktDialogOpen) return;

    const addContact = () =>
      updateLastContactMutation.mutate({
        contactType: ContactTypes.informativni_poziv,
        komentar: text,
        zaposleni_id: selectedZaposleni?._id,
      });

    // Save what was typed first, so the contact line lands under it.
    if (dirtyFields.komentar) {
      updateFirmaMutation.mutate(
        { komentar: watch("komentar") },
        {
          onSuccess: (saved) => {
            loadedKomentar.current = saved.komentar ?? "";
            resetField("komentar", { defaultValue: loadedKomentar.current });
            addContact();
          },
        },
      );
    } else {
      addContact();
    }
    setIsKontaktDialogOpen(false);
  };

  function renderFiled(item: Metadata, errors: any) {
    if (item.inputType === InputTypesSchema.enum.Text) {
      const isEmail = item.key === "e_mail";

      return (
        <TextField
          {...register(item.key as keyof FirmaFormInput)}
          label={item.label}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  {item.inputAdornment}
                </InputAdornment>
              ),
            },
          }}
          name={item.key}
          onBlur={
            isEmail ? withEmailBlur(register("e_mail").onBlur) : undefined
          }
          error={isEmail ? Boolean(errors.e_mail) : Boolean(errors[item.key])}
          helperText={
            isEmail ? (
              errors.e_mail?.message ? (
                errors.e_mail.message
              ) : suppressionWarning ? (
                <Typography
                  component="span"
                  variant="caption"
                  color="warning.main"
                >
                  {suppressionWarning}
                </Typography>
              ) : null
            ) : (
              errors[item.key]?.message
            )
          }
        />
      );
    }

    if (item.inputType === InputTypesSchema.enum.TextMultiline) {
      return (
        <TextField
          {...register(item.key as keyof FirmaFormInput)}
          label={item.label}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start" sx={{ pt: 1.5 }}>
                  {item.inputAdornment}
                </InputAdornment>
              ),
              sx: { alignItems: "flex-start" },
            },
          }}
          name={item.key}
          multiline
          rows={10}
          error={errors[item.key]}
          helperText={errors[item.key]?.message}
        />
      );
    }

    if (item.key === "tip_firme") {
      return (
        <Autocomplete
          options={tipoviFirme || []}
          getOptionLabel={(option) => option.tip_firme}
          disablePortal
          isOptionEqualToValue={(option, value) => option._id === value._id}
          renderInput={(params) => <TextField {...params} label={item.label} />}
          onChange={(_event, newValue) => {
            setValue("tip_firme", newValue?._id ?? "", { shouldDirty: true });
          }}
          value={
            tipoviFirme?.find((option) => option._id === watch("tip_firme")) ??
            null
          }
        />
      );
    }

    if (item.key === "delatnost") {
      return (
        <Autocomplete
          options={delatnosti || []}
          getOptionLabel={(option) => option.delatnost}
          disablePortal
          isOptionEqualToValue={(option, value) => option._id === value._id}
          renderInput={(params) => <TextField {...params} label={item.label} />}
          onChange={(_event, newValue) => {
            setValue("delatnost", newValue?._id ?? "", { shouldDirty: true });
          }}
          value={
            delatnosti?.find((option) => option._id === watch("delatnost")) ??
            null
          }
        />
      );
    }

    if (item.inputType === InputTypesSchema.enum.Select) {
      let optionsData: string[] = [];
      switch (item.key) {
        case "velicina_firme":
          optionsData = velicineFirme;
          break;
        case "stanje_firme":
          optionsData = stanjaFirme;
          break;
        default:
          break;
      }

      return (
        <AutocompleteSingle
          data={optionsData}
          placeholder={item.label}
          preselected={watch(item.key as keyof FirmaFormInput) as string}
          onChange={(newValue) => {
            setValue(item.key as keyof FirmaFormInput, newValue, {
              shouldDirty: true,
            });
          }}
        />
      );
    }
  }

  const inputItems = (inputType: InputTypes) => {
    return firmaFormMetadata
      .filter((element) => element.inputType === inputType)
      .map((item: Metadata) => {
        return (
          <FormControl fullWidth key={item.key}>
            {renderFiled(item, errors)}
          </FormControl>
        );
      });
  };

  const mailingStatus = watch("mailing_status") ?? MAILING_STATUS.SUBSCRIBED;
  const email = watch("e_mail");

  const {
    suppressionWarning,
    handleMailingListChange,
    isPending: isMailingStatusPending,
    withEmailBlur,
  } = useEmailSuppression(email, setValue);

  const previousContacts = inputCompany?.last_contacted || [];
  const lastContact = previousContacts[previousContacts.length - 1];
  const contactedAgo = lastContact
    ? differenceInCalendarDays(new Date(), new Date(lastContact.date))
    : 0;
  const wasContactedWithin180Days =
    lastContact?.date !== undefined && contactedAgo <= 180;
  const isLastContactToday = isNil(lastContact?.date)
    ? false
    : isToday(lastContact.date);

  return (
    <Box
      onSubmit={handleSubmit(onSubmit, onError)}
      component="form"
      sx={{ mt: 4 }}
    >
      <MailingListSwitch
        status={mailingStatus}
        hasEmail={Boolean(email)}
        isPending={isMailingStatusPending}
        onChange={handleMailingListChange}
      />
      <Grid container m={0} spacing={2}>
        {inputItems(InputTypesSchema.enum.Text).map((item) => {
          return (
            <Grid key={item.key} size={{ xs: 12, md: 6, lg: 4 }}>
              {item}
            </Grid>
          );
        })}
        <Grid size={{ xs: 12 }}>
          <Box
            sx={{
              bgcolor: colors.blue[50],
              border: "1px solid",
              borderColor: "primary.light",
              borderRadius: 1,
              p: 2,
            }}
          >
            <Typography variant="subtitle2" color="primary.dark" gutterBottom>
              Status kontaktiranja
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Grid size={{ xs: 12, md: 4, lg: 4 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    alignItems: "flex-start",
                  }}
                >
                  <Button
                    disabled={
                      !currentFirmaId ||
                      updateLastContactMutation.isPending ||
                      isLastContactToday
                    }
                    onClick={() => setIsKontaktDialogOpen(true)}
                    variant="outlined"
                  >
                    Kontaktirana informativno
                  </Button>

                  {updateLastContactMutation.isError && (
                    <Typography variant="caption" color="error.main">
                      Greška: {updateLastContactMutation.error?.message}
                    </Typography>
                  )}
                </Box>

                <Activity
                  mode={wasContactedWithin180Days ? "visible" : "hidden"}
                >
                  <Typography variant="body2" color="success.main">
                    ✓ Kontaktirana u poslednjih 180 dana ({contactedAgo})
                  </Typography>
                </Activity>
                <Activity
                  mode={
                    !wasContactedWithin180Days && lastContact
                      ? "visible"
                      : "hidden"
                  }
                >
                  <Typography variant="body2" color="error.main">
                    ✗ Nije kontaktirana u poslednjih 180 dana{" "}
                    {contactedAgo <= 180 ? "" : `(${contactedAgo} dana)`}
                  </Typography>
                </Activity>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 0.5 }}
                >
                  Kliknite na dugme ako ste kontaktirali ovu firmu
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 4, lg: 4 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%", // Helps keep it vertically centered with the columns next to it
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                    sx={{ mb: 1.5 }}
                  >
                    Poslednji kontakt
                  </Typography>
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Kontaktirao/la:
                      </Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {lastContact ? lastContact.e_mail : "—"}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Datum:
                      </Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {lastContact
                          ? formatDate(new Date(lastContact.date), "dd.MM.yyyy")
                          : "—"}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Način:
                      </Typography>
                      <Typography variant="body2" fontWeight={500}>
                        {lastContact ? lastContact.contact_type : "—"}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 4, lg: 4 }}>
                <Grid
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Box sx={{ textAlign: "center" }}>
                    <Button
                      disabled={
                        !currentFirmaId ||
                        !lastContact ||
                        lastContact.contact_type ===
                          ContactTypes.komercijalni_poziv
                      }
                      onClick={() =>
                        updateLastContactMutation.mutate({
                          contactType: ContactTypes.komercijalni_poziv,
                        })
                      }
                      variant="outlined"
                    >
                      Obavljen Komercijalni Razgovor
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Grid>
        <Divider sx={{ width: "100%", my: 4 }} />

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Autocomplete
            fullWidth
            options={mesta || []}
            getOptionLabel={(option) => option.naziv_mesto}
            disablePortal
            isOptionEqualToValue={(option, value) => option._id === value._id}
            renderInput={(params) => <TextField {...params} label="Mesto" />}
            onChange={(_event, newValue) => {
              setValue("mesto", newValue?._id ?? "", { shouldDirty: true });
            }}
            value={
              mesta?.find((option) => option._id === watch("mesto")) ?? null
            }
          />
        </Grid>
        {inputItems(InputTypesSchema.enum.Select).map((item) => {
          return (
            <Grid key={item.key} size={{ xs: 12, md: 6, lg: 4 }}>
              {item}
            </Grid>
          );
        })}

        <Divider sx={{ width: "100%", my: 4 }} />
        {inputItems(InputTypesSchema.enum.TextMultiline).map((item) => {
          return (
            <Grid key={item.key} size={{ xs: 12 }}>
              {item}
            </Grid>
          );
        })}

        <Grid
          size={{ xs: 12 }}
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box>
            <Button
              sx={{ my: 2 }}
              size="large"
              variant="contained"
              color="success"
              type="submit"
              disabled={!watch("naziv_firme") || isSubmitting}
            >
              Sačuvaj
            </Button>
            {!watch("naziv_firme") && (
              <Typography color="error" sx={{ mt: 1 }}>
                Polje "Naziv firme" mora biti popunjeno
              </Typography>
            )}
          </Box>
          {inputCompany?._id && (
            <Button
              sx={{ my: 2 }}
              size="large"
              variant="contained"
              color="error"
              onClick={handleDelete}
            >
              Obriši firmu
            </Button>
          )}
        </Grid>

        {/* Displaying errors from the mutation hooks */}
        {(createFirmaMutation.isError ||
          updateFirmaMutation.isError ||
          deleteFirmaMutation.isError) && ( // Include delete error
          <Alert severity="error" sx={{ width: "100%", mt: 2 }}>
            Greška:{" "}
            {createFirmaMutation.error?.message ||
              updateFirmaMutation.error?.message ||
              deleteFirmaMutation.error?.message}
          </Alert>
        )}

        {/* Displaying success messages from the mutation hooks */}
        {(createFirmaMutation.isSuccess ||
          updateFirmaMutation.isSuccess ||
          deleteFirmaMutation.isSuccess) && (
          <Alert severity="success" sx={{ width: "100%", mt: 2 }}>
            {createFirmaMutation.isSuccess
              ? "Firma uspešno sačuvana!"
              : updateFirmaMutation.isSuccess
                ? "Firma uspešno ažurirana!"
                : deleteFirmaMutation.isSuccess
                  ? "Firma uspešno obrisana!"
                  : null}
          </Alert>
        )}
      </Grid>
      <KontaktKomentarDialog
        open={isKontaktDialogOpen}
        onClose={() => setIsKontaktDialogOpen(false)}
        zaposleniList={inputCompany?.zaposleni ?? []}
        onConfirm={handleKontaktConfirm}
      />
    </Box>
  );
};
