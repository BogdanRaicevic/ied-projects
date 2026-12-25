import AddBoxIcon from "@mui/icons-material/AddBox";
import { Box, Button, Chip, Grid, TextField } from "@mui/material";
import { xor } from "es-toolkit";
import {
  type DelatnostFromDBType,
  MAILING_STATUS,
  MAILING_STATUS_LABEL,
  NEGACIJA,
  type NegacijaType,
  type ParametriPretrage,
  type RadnoMestoFromDBType,
  type TipFirmeFromDBType,
  type TipSeminaraFromDB,
} from "ied-shared";
import { useMemo } from "react";
import { useGetMesta } from "../../hooks/mesto/useMestoQueries";
import { useGetRadnaMesta } from "../../hooks/radnoMesto/useRadnoMestoQueries";
import { useGetAllSeminari } from "../../hooks/seminar/useSeminarQueries";
import { useFetchTipoviSeminara } from "../../hooks/tipSeminara/useTipSeminaraQueries";
import { useFetchPretragaData } from "../../hooks/useFetchData";
import { usePretragaStore } from "../../store/pretragaParameters.store";
import { formatDatumi } from "../../utils/helpers";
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

  const { data: radnaMesta, isLoading: isLoadingRadnaMesta } =
    useGetRadnaMesta();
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

  const { data: seminari, isLoading: isLoadingSeminars } = useGetAllSeminari();

  const seminarOptions = useMemo(
    () =>
      (seminari ?? []).map(({ _id, naziv, datumi }) => ({
        _id,
        naziv: `${formatDatumi(datumi)} - ${naziv}`,
      })),
    [seminari],
  );

  const filters = usePretragaStore((state) => state.filters);
  const setFilter = usePretragaStore((state) => state.setFilter);
  const filterCount = countUsedPretragaParameters(filters);

  const negacije = filters.negacije ?? [];
  const negationCheckbox = (value: NegacijaType) => (
    <NegationCheckbox
      value={value}
      negationChecked={negacije.includes(value)}
      onNegationChange={() => setFilter({ negacije: xor(negacije, [value]) })}
    />
  );

  return (
    <>
      <Grid container spacing={2} marginTop={2}>
        <Grid size={8}>
          <Grid container direction="column" gap={2}>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <MultiSelectAutocomplete<RadnoMestoFromDBType>
                  labelKey="radno_mesto"
                  options={radnaMesta || []}
                  value={filters.radnaMesta ?? []}
                  onChange={(radnaMesta) => setFilter({ radnaMesta })}
                  inputLabel="Radno Mesto"
                  inputPlaceholder={isLoadingRadnaMesta ? "Učitavanje..." : ""}
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.radnoMesto)}
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <MultiSelectAutocomplete<TipFirmeFromDBType>
                  labelKey="tip_firme"
                  options={tipoviFirme || []}
                  value={filters.tipoviFirme ?? []}
                  onChange={(tipoviFirme) => setFilter({ tipoviFirme })}
                  inputLabel="Tip Firme"
                  inputPlaceholder=""
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.tipFirme)}
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <MultiSelectAutocomplete<DelatnostFromDBType>
                  labelKey="delatnost"
                  options={delatnosti || []}
                  value={filters.delatnosti ?? []}
                  onChange={(delatnosti) => setFilter({ delatnosti })}
                  inputLabel="Delatnost"
                  inputPlaceholder=""
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.delatnost)}
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <HierarchyPicker
                  id="mesta"
                  items={mestaItems}
                  value={filters.mesta ?? []}
                  onChange={(mesta) => setFilter({ mesta })}
                  placeholder="Mesta"
                  loading={isLoadingMesta}
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.mesto)}
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <MultiSelectAutocomplete
                  labelKey="naziv"
                  options={seminarOptions}
                  onChange={(seminari) => setFilter({ seminari })}
                  inputLabel="Seminar"
                  inputPlaceholder={
                    isLoadingSeminars ? "Učitavanje..." : "Izaberite seminare"
                  }
                  value={filters.seminari ?? []}
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.seminar)}
              </Grid>
            </Grid>
            <Grid container alignItems="center">
              <Grid size={10} sx={{ width: "75%" }}>
                <MultiSelectAutocomplete<TipSeminaraFromDB>
                  labelKey="tipSeminara"
                  options={tipoviSeminara || []}
                  value={filters.tipoviSeminara ?? []}
                  onChange={(tipoviSeminara) => setFilter({ tipoviSeminara })}
                  inputLabel="Tip seminara"
                  inputPlaceholder={
                    isLoadingTipoviSeminara
                      ? "Učitavanje..."
                      : "Izaberite tipove seminara"
                  }
                />
              </Grid>
              <Grid px={2} size={2}>
                {negationCheckbox(NEGACIJA.tipSeminara)}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={2}>
          <CheckboxList
            data={velicineFirme}
            subheader="Veličine Firmi"
            checkedValues={filters.velicineFirme ?? []}
            onCheckedChange={(velicineFirme) => setFilter({ velicineFirme })}
          />
        </Grid>
        <Grid size={2}>
          <CheckboxList
            data={stanjaFirme}
            subheader="Stanja Firmi"
            checkedValues={filters.stanjaFirme ?? []}
            onCheckedChange={(stanjaFirme) => setFilter({ stanjaFirme })}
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
            <MultiSelectAutocomplete
              labelKey="naziv"
              options={MAILING_STATUS_OPTIONS}
              value={filters[name] ?? []}
              onChange={(value) => setFilter({ [name]: value })}
              inputLabel={subheader}
              inputPlaceholder="Svi statusi"
            />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} columns={12} mt={4} mb={4}>
        <Grid size={3}>
          <TextField
            fullWidth
            label="Ime Firme"
            value={filters.imeFirme}
            onChange={(e) => setFilter({ imeFirme: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="PIB"
            value={filters.pib}
            onChange={(e) => setFilter({ pib: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="Matični broj"
            value={filters.maticniBroj}
            onChange={(e) => setFilter({ maticniBroj: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="E-mail"
            value={filters.email}
            onChange={(e) => setFilter({ email: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="JBKJS"
            value={filters.jbkjs}
            onChange={(e) => setFilter({ jbkjs: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="Komentar"
            value={filters.komentar}
            onChange={(e) => setFilter({ komentar: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="Ime i prezime zaposlenog"
            value={filters.imePrezime}
            onChange={(e) => setFilter({ imePrezime: e.target.value })}
          />
        </Grid>
        <Grid size={3}>
          <TextField
            fullWidth
            label="E-mail zaposlenog"
            value={filters.emailZaposlenog}
            onChange={(e) => setFilter({ emailZaposlenog: e.target.value })}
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
          <ExportButtons />

          {filterCount > 0 && (
            <Chip
              sx={{ m: 1 }}
              color="warning"
              label={`Izabrano filtera: ${filterCount}`}
            />
          )}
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
    </>
  );
}
