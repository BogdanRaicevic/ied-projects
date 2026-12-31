import { zodResolver } from "@hookform/resolvers/zod";
import {
  Business,
  Comment,
  ConfirmationNumber,
  Email,
  Filter1,
  Home,
  LocalPolice,
  Phone,
} from "@mui/icons-material";
import {
  Autocomplete,
  Box,
  Button,
  colors,
  Divider,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { differenceInCalendarDays, isToday } from "date-fns";
import { isNil } from "es-toolkit";
import {
  ContactTypes,
  FirmaFormSchema,
  type FirmaType,
  MAILING_STATUS,
  type ZaposleniType,
} from "ied-shared";
import { Activity, type FC, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import { changedFields } from "../../utils/form";
import { formatDatum } from "../../utils/helpers";
import { keepAddedLines } from "../../utils/komentar";
import KontaktKomentarDialog from "../Dialogs/KontaktKomentarDialog";
import MailingListSwitch from "../MailingListSwitch";

type FirmaFormProps = {
  inputCompany: FirmaType;
};

type FirmaFormInput = z.input<typeof FirmaFormSchema>;
type FirmaFormOutput = z.output<typeof FirmaFormSchema>;

export const FirmaForm: FC<FirmaFormProps> = ({ inputCompany }) => {
  const {
    control,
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
      updateFirmaMutation.mutate(changedFields(data, dirtyFields), {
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
      deleteFirmaMutation.mutate();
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

  const mailingStatus = watch("mailing_status") ?? MAILING_STATUS.SUBSCRIBED;
  const email = watch("e_mail");

  const {
    suppressionWarning,
    handleMailingListChange,
    isPending: isMailingStatusPending,
    withEmailBlur,
  } = useEmailSuppression(email, mailingStatus, setValue);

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
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("naziv_firme")}
            fullWidth
            label="Naziv Firme"
            error={Boolean(errors.naziv_firme)}
            helperText={errors.naziv_firme?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Business />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("adresa")}
            fullWidth
            label="Adresa"
            error={Boolean(errors.adresa)}
            helperText={errors.adresa?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Home />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("PIB")}
            fullWidth
            label="PIB"
            error={Boolean(errors.PIB)}
            helperText={errors.PIB?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <ConfirmationNumber />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("telefon")}
            fullWidth
            label="Telefon"
            error={Boolean(errors.telefon)}
            helperText={errors.telefon?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("e_mail")}
            onBlur={withEmailBlur(register("e_mail").onBlur)}
            fullWidth
            label="Email"
            error={Boolean(errors.e_mail)}
            helperText={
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
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("jbkjs")}
            fullWidth
            label="JBKJS"
            error={Boolean(errors.jbkjs)}
            helperText={errors.jbkjs?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Filter1 />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <TextField
            {...register("maticni_broj")}
            fullWidth
            label="Matični broj"
            error={Boolean(errors.maticni_broj)}
            helperText={errors.maticni_broj?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LocalPolice />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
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
                        {lastContact ? formatDatum(lastContact.date) : "—"}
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
          <Controller
            name="mesto"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={mesta ?? []}
                getOptionLabel={(option) => option.naziv_mesto}
                value={
                  mesta?.find((option) => option._id === field.value) ?? null
                }
                onChange={(_event, newValue) => {
                  field.onChange(newValue?._id ?? "");
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Mesto" />
                )}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Controller
            name="tip_firme"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={tipoviFirme ?? []}
                getOptionLabel={(option) => option.tip_firme}
                value={
                  tipoviFirme?.find((option) => option._id === field.value) ??
                  null
                }
                onChange={(_event, newValue) => {
                  field.onChange(newValue?._id ?? "");
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Tip firme" />
                )}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Controller
            name="velicina_firme"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={velicineFirme ?? []}
                value={field.value || null}
                onChange={(_event, newValue) => {
                  field.onChange(newValue ?? "");
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Veličina firme" />
                )}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Controller
            name="stanje_firme"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={stanjaFirme ?? []}
                value={field.value || null}
                onChange={(_event, newValue) => {
                  field.onChange(newValue ?? "");
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Stanje firme" />
                )}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Controller
            name="delatnost"
            control={control}
            render={({ field }) => (
              <Autocomplete
                disablePortal
                options={delatnosti ?? []}
                getOptionLabel={(option) => option.delatnost}
                value={
                  delatnosti?.find((option) => option._id === field.value) ??
                  null
                }
                onChange={(_event, newValue) => {
                  field.onChange(newValue?._id ?? "");
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Delatnosti" />
                )}
              />
            )}
          />
        </Grid>

        <Divider sx={{ width: "100%", my: 4 }} />
        <Grid size={{ xs: 12 }}>
          <TextField
            {...register("komentar")}
            fullWidth
            multiline
            rows={10}
            label="Komentari"
            error={Boolean(errors.komentar)}
            helperText={errors.komentar?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ pt: 1.5 }}>
                    <Comment />
                  </InputAdornment>
                ),
                sx: { alignItems: "flex-start" },
              },
            }}
          />
        </Grid>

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
