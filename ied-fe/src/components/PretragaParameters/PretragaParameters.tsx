import AddBoxIcon from "@mui/icons-material/AddBox";
import SearchIcon from "@mui/icons-material/Search";
import {
  Autocomplete,
  Badge,
  Box,
  Button,
  Chip,
  Grid,
  TextField,
} from "@mui/material";
import {
  MAILING_STATUS,
  MAILING_STATUS_LABEL,
  type MestoFromDBType,
  NEGACIJA,
  type ParametriPretrage,
  type TipSeminaraFromDB,
} from "ied-shared";
import { useCallback, useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useGetMesta } from "../../hooks/mesto/useMestoQueries";
import { useGetRadnaMestaNames } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import { useSearchSeminari } from "../../hooks/seminar/useSeminarQueries";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import { useFetchPretragaData } from "../../hooks/useFetchData";
import {
  defaultPretrageParameters,
  usePretragaStore,
} from "../../store/pretragaParameters.store";
import { env } from "../../utils/envVariables";
import { formatDatumi } from "../../utils/helpers";
import AutocompleteMultiple from "../Autocomplete/Multiple";
import MultiSelectAutocomplete from "../Autocomplete/MultiSelectAutocomplete";
import CheckboxList from "../CheckboxList";
import HierarchyPicker from "../HierarchyPicker/HierarchyPicker";
import NegationCheckbox from "../NegationCheckbox";
import { ExportButtons } from "./ExportButtons";

const MAILING_STATUS_OPTIONS = Object.values(MAILING_STATUS).map((s) => ({
  _id: s,
  naziv: MAILING_STATUS_LABEL[s],
}));

function countUsedPretragaParameters(params: ParametriPretrage): number {
  let filterCount = 0;

  const stringKeys = [
    "imeFirme",
    "pib",
    "email",
    "jbkjs",
    "maticniBroj",
    "komentar",
    "imePrezime",
    "emailZaposlenog",
  ] as const satisfies readonly (keyof ParametriPretrage)[];
  for (const key of stringKeys) {
    const v = params[key];
    if (typeof v === "string" && v.trim() !== "") {
      filterCount++;
    }
  }

  const arrayKeys = [
    "velicineFirme",
    "radnaMesta",
    "tipoviFirme",
    "delatnosti",
    "mesta",
    "negacije",
    "stanjaFirme",
    "seminari",
    "tipoviSeminara",
  ] as const satisfies readonly (keyof ParametriPretrage)[];
  for (const key of arrayKeys) {
    const v = params[key];
    if (Array.isArray(v) && v.length > 0) {
      filterCount++;
    }
  }

  for (const key of ["firmaMailingStatus", "zaposleniMailingStatus"] as const) {
    const statusi = params[key];
    const isDefault =
      statusi?.length === 1 && statusi[0] === MAILING_STATUS.SUBSCRIBED;
    if (statusi && !isDefault) filterCount++;
  }

  return filterCount;
}

export default function PretragaParameters() {
  const { delatnosti, tipoviFirme, velicineFirme, stanjaFirme } =
    useFetchPretragaData();

  const { data: radnaMesta } = useGetRadnaMestaNames();
  const { data: mesta, isLoading: isLoadingMesta } = useGetMesta();
  const mestaItems = useMemo(
    () =>
      (mesta ?? []).map((m) => ({
        id: m._id,
        label: m.naziv_mesto,
        parentId: m.parent,
      })),
    [mesta],
  );

  const { data: tipoviSeminara, isLoading: isLoadingTipoviSeminara } =
    useFetchTipoviSeminara();

  const { data: fetchedSeminars, isLoading: isLoadingSeminars } =
    useSearchSeminari({
      pageIndex: 0,
      pageSize: 50,
      queryParameters: {
        naziv: "",
        lokacija: "",
        predavac: "",
        tipSeminara: [],
      },
    });

  const seminarOptions = useMemo(
    () =>
      (fetchedSeminars?.seminari ?? [])
        .filter((seminar) => typeof seminar._id === "string")
        .map((seminar) => ({
          _id: seminar._id as string,
          naziv: `${formatDatumi(seminar.datumi)} - ${seminar.naziv}`,
        })),
    [fetchedSeminars],
  );

  const {
    setPretragaParameters,
    setPaginationParameters,
    setAppliedParameters,
    appliedParameters,
    loadFromStorage,
  } = usePretragaStore();

  const { control, handleSubmit, reset } = useForm<ParametriPretrage>({
    defaultValues: defaultPretrageParameters,
  });

  const watchedPretragaParameters = useWatch({ control });
  const selectedPretragaFilterCount = useMemo(
    () =>
      countUsedPretragaParameters({
        ...defaultPretrageParameters,
        ...watchedPretragaParameters,
      }),
    [watchedPretragaParameters],
  );

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Effect to update the form when storePretragaParameters changes (e.g., after loading from localStorage)
  useEffect(() => {
    reset(appliedParameters);
  }, [appliedParameters, reset]);

  const onSubmit = useCallback(
    (data: ParametriPretrage) => {
      setPretragaParameters(data);
      setPaginationParameters({ pageIndex: 0, pageSize: 50 });
      setAppliedParameters();
    },
    [setPretragaParameters, setPaginationParameters, setAppliedParameters],
  );

  const toggleNegation = useCallback((field: any, val: string) => {
    if (field.value?.includes(val)) {
      field.onChange(field.value.filter((v: string) => v !== val));
    } else {
      field.onChange([...(field.value || []), val]);
    }
  }, []);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={2} marginTop={2}>
        <Grid size={8}>
          <Grid container direction="column" gap={2}>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="radnaMesta"
                  control={control}
                  render={({ field }) => (
                    <AutocompleteMultiple
                      data={radnaMesta}
                      onCheckedChange={field.onChange}
                      placeholder="Radno Mesto"
                      id="radno-mesto"
                      checkedValues={field.value || []}
                    />
                  )}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.radnoMesto}
                      negationChecked={
                        field.value?.includes(NEGACIJA.radnoMesto) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="tipoviFirme"
                  control={control}
                  render={({ field }) => (
                    <AutocompleteMultiple
                      data={tipoviFirme}
                      onCheckedChange={field.onChange}
                      placeholder="Tip Firme"
                      id="tip-firme"
                      checkedValues={field.value || []}
                    />
                  )}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.tipFirme}
                      negationChecked={
                        field.value?.includes(NEGACIJA.tipFirme) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="delatnosti"
                  control={control}
                  render={({ field }) => (
                    <AutocompleteMultiple
                      data={delatnosti}
                      onCheckedChange={field.onChange}
                      placeholder="Delatnost"
                      id="delatnost"
                      checkedValues={field.value || []}
                    />
                  )}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.delatnost}
                      negationChecked={
                        field.value?.includes(NEGACIJA.delatnost) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="mesta"
                  control={control}
                  render={({ field }) => {
                    const selectedIds = new Set(field.value ?? []);
                    return (
                      <Autocomplete
                        multiple
                        id="mesta"
                        disableCloseOnSelect
                        getOptionLabel={(option) => option.naziv_mesto}
                        isOptionEqualToValue={(option, value) =>
                          option._id === value._id
                        }
                        options={mesta || []}
                        renderValue={(
                          mestaObjects: readonly MestoFromDBType[],
                        ) =>
                          mestaObjects.map((mestoObject: MestoFromDBType) => {
                            return (
                              <Chip
                                sx={{ m: 0.4 }}
                                variant="outlined"
                                onDelete={() =>
                                  field.onChange(
                                    field.value?.filter(
                                      (v) => v !== mestoObject._id,
                                    ),
                                  )
                                }
                                label={mestoObject.naziv_mesto}
                                key={mestoObject._id}
                              />
                            );
                          })
                        }
                        renderInput={(params) => (
                          <TextField {...params} placeholder="Mesta" />
                        )}
                        onChange={(_event, newValue) =>
                          field.onChange(newValue.map((m) => m._id))
                        }
                        value={
                          mesta?.filter((m) => selectedIds.has(m._id)) ?? []
                        }
                      />
                    );
                  }}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.mesto}
                      negationChecked={
                        field.value?.includes(NEGACIJA.mesto) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
            {env.ffHierarchyPicker && (
              <Grid container alignItems="center">
                <Grid size={10} sx={{ width: "75%" }}>
                  <Controller
                    name="mesta"
                    control={control}
                    render={({ field }) => (
                      <HierarchyPicker
                        id="mesta-new"
                        items={mestaItems}
                        value={field.value ?? []}
                        onChange={field.onChange}
                        placeholder="Mesta (novo)"
                        loading={isLoadingMesta}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            )}
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="seminari"
                  control={control}
                  render={({ field }) => (
                    <MultiSelectAutocomplete
                      labelKey="naziv"
                      options={seminarOptions}
                      onChange={(newValue) => field.onChange(newValue)}
                      inputLabel="Seminar"
                      inputPlaceholder={
                        isLoadingSeminars
                          ? "Učitavanje..."
                          : "Izaberite seminare"
                      }
                      value={field.value || []}
                    />
                  )}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.seminar}
                      negationChecked={
                        field.value?.includes(NEGACIJA.seminar) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <Controller
                  name="tipoviSeminara"
                  control={control}
                  render={({ field }) => (
                    <MultiSelectAutocomplete<TipSeminaraFromDB>
                      labelKey="tipSeminara"
                      options={tipoviSeminara || []}
                      value={field.value || []}
                      onChange={(newValue) => field.onChange(newValue)}
                      inputLabel="Tip seminara"
                      inputPlaceholder={
                        isLoadingTipoviSeminara
                          ? "Učitavanje..."
                          : "Izaberite tipove seminara"
                      }
                    />
                  )}
                />
              </Grid>
              <Grid px={2} size={2}>
                <Controller
                  name="negacije"
                  control={control}
                  render={({ field }) => (
                    <NegationCheckbox
                      value={NEGACIJA.tipSeminara}
                      negationChecked={
                        field.value?.includes(NEGACIJA.tipSeminara) || false
                      }
                      onNegationChange={(val) => toggleNegation(field, val)}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={2}>
          <Controller
            name="velicineFirme"
            control={control}
            render={({ field }) => (
              <CheckboxList
                data={velicineFirme}
                subheader="Veličine Firmi"
                checkedValues={field.value || []}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </Grid>
        <Grid size={2}>
          <Controller
            name="stanjaFirme"
            control={control}
            render={({ field }) => (
              <CheckboxList
                data={stanjaFirme}
                subheader="Stanja Firmi"
                checkedValues={field.value || []}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} mt={2}>
        {(
          [
            ["firmaMailingStatus", "Firme — mejling lista"],
            ["zaposleniMailingStatus", "Zaposleni — mejling lista"],
          ] as const
        ).map(([name, subheader]) => (
          <Grid key={name} size={3}>
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <MultiSelectAutocomplete
                  labelKey="naziv"
                  options={MAILING_STATUS_OPTIONS}
                  value={field.value || []}
                  onChange={field.onChange}
                  inputLabel={subheader}
                  inputPlaceholder="Svi statusi"
                />
              )}
            />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} columns={12} mt={4} mb={4}>
        <Grid size={3}>
          <Controller
            name="imeFirme"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="Ime Firme" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="pib"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="PIB" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="maticniBroj"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="Matični broj" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="E-mail" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="jbkjs"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="JBKJS" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="komentar"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="Komentar" {...field} />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="imePrezime"
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                label="Ime i prezime zaposlenog"
                {...field}
              />
            )}
          />
        </Grid>
        <Grid size={3}>
          <Controller
            name="emailZaposlenog"
            control={control}
            render={({ field }) => (
              <TextField fullWidth label="E-mail zaposlenog" {...field} />
            )}
          />
        </Grid>
      </Grid>

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        marginBottom={4}
      >
        <Box>
          <ExportButtons control={control} />

          <Badge
            badgeContent={selectedPretragaFilterCount}
            color="warning"
            overlap="circular"
            invisible={selectedPretragaFilterCount === 0}
            sx={{
              m: 1,
              "& .MuiBadge-badge": {
                right: 0,
                top: 0,
              },
            }}
          >
            <Button
              variant="contained"
              size="large"
              color="info"
              startIcon={<SearchIcon />}
              type="submit"
            >
              Pretraži
            </Button>
          </Badge>
        </Box>

        <Box>
          <Button
            startIcon={<AddBoxIcon />}
            href="/Firma"
            target="_blank"
            sx={{ m: 1 }}
            variant="contained"
            size="large"
            color="secondary"
          >
            Dodaj Firmu
          </Button>
        </Box>
      </Box>
    </form>
  );
}
