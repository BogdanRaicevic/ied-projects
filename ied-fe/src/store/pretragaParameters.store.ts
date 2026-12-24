import {
  MAILING_STATUS,
  type NegacijaType,
  type ParametriPretrage,
  ParametriPretrageSchema,
} from "ied-shared";
import { create } from "zustand";

type Pagination = {
  pageIndex: number;
  pageSize: number;
};

type PretragaStore = {
  pretragaParameters: ParametriPretrage;
  appliedParameters: ParametriPretrage;
  pagination: Pagination;
  zaposleniPagination: Pagination;
  setPretragaParameters: (params: Partial<ParametriPretrage>) => void;
  setPaginationParameters: (pagination: Pagination) => void;
  setZaposleniPagination: (pagination: Pagination) => void;
  toggleNegation: (value: NegacijaType) => void;
  setAppliedParameters: () => void;
  loadFromStorage: () => void;
  resetParameters: () => void;
};

const APPLIED_PRETRAGE = "appliedPretragaParameters";
const PAGINATION_PRETRAGE = "tablePagination";
const PAGINATION_ZAPOSLENI = "zaposleniTablePagination";

const defaultPagination = {
  pageIndex: 0,
  pageSize: 50,
};
export const defaultPretrageParameters: ParametriPretrage = {
  imeFirme: "",
  pib: "",
  email: "",
  velicineFirme: [],
  radnaMesta: [],
  tipoviFirme: [],
  delatnosti: [],
  mesta: [],
  negacije: [],
  stanjaFirme: [],
  jbkjs: "",
  maticniBroj: "",
  komentar: "",
  seminari: [],
  imePrezime: "",
  emailZaposlenog: "",
  // Default keeps search and export campaign-safe.
  firmaMailingStatus: [MAILING_STATUS.SUBSCRIBED],
  zaposleniMailingStatus: [MAILING_STATUS.SUBSCRIBED],
  tipoviSeminara: [],
};

export const usePretragaStore = create<PretragaStore>((set, get) => ({
  pretragaParameters: defaultPretrageParameters,
  appliedParameters: defaultPretrageParameters,
  pagination: defaultPagination,
  zaposleniPagination: defaultPagination,
  setPretragaParameters: (params) =>
    set((state) => ({
      pretragaParameters: {
        ...state.pretragaParameters,
        ...params,
      },
    })),
  setPaginationParameters: (pagination) =>
    set((state) => {
      const newPagination = {
        ...state.pagination,
        ...pagination,
      };
      localStorage.setItem(PAGINATION_PRETRAGE, JSON.stringify(newPagination));
      return { pagination: newPagination };
    }),
  setZaposleniPagination: (zaposleniPagination) => {
    localStorage.setItem(
      PAGINATION_ZAPOSLENI,
      JSON.stringify(zaposleniPagination),
    );
    set({ zaposleniPagination });
  },
  toggleNegation: (value) =>
    set((state) => {
      const currentNegacije = state.pretragaParameters.negacije || [];
      const negacije = currentNegacije.includes(value)
        ? currentNegacije.filter((v) => v !== value)
        : [...currentNegacije, value];

      return {
        pretragaParameters: {
          ...state.pretragaParameters,
          negacije,
        },
      };
    }),
  setAppliedParameters: () => {
    const { pretragaParameters } = get();
    localStorage.setItem(APPLIED_PRETRAGE, JSON.stringify(pretragaParameters));
    localStorage.removeItem(PAGINATION_PRETRAGE);
    localStorage.removeItem(PAGINATION_ZAPOSLENI);
    set({
      appliedParameters: pretragaParameters,
      pagination: defaultPagination,
      zaposleniPagination: defaultPagination,
    });
  },
  loadFromStorage: () => {
    const saved = ParametriPretrageSchema.safeParse(
      JSON.parse(localStorage.getItem(APPLIED_PRETRAGE) ?? "{}"),
    );
    // Saved by an older app version (e.g. radno mesto names): start over.
    if (!saved.success) {
      get().resetParameters();
      return;
    }
    // Defaults first: parameters saved before a filter existed get its default.
    const appliedParameters = { ...defaultPretrageParameters, ...saved.data };
    set({ appliedParameters, pretragaParameters: appliedParameters });

    const savedPagination = localStorage.getItem(PAGINATION_PRETRAGE);
    const savedZaposleniPagination = localStorage.getItem(PAGINATION_ZAPOSLENI);
    set({
      pagination: savedPagination
        ? JSON.parse(savedPagination)
        : defaultPagination,
      zaposleniPagination: savedZaposleniPagination
        ? JSON.parse(savedZaposleniPagination)
        : defaultPagination,
    });
  },
  resetParameters: () => {
    set({
      pretragaParameters: defaultPretrageParameters,
      appliedParameters: defaultPretrageParameters,
      pagination: defaultPagination,
      zaposleniPagination: defaultPagination,
    });
    localStorage.removeItem(PAGINATION_PRETRAGE);
    localStorage.removeItem(PAGINATION_ZAPOSLENI);
    localStorage.removeItem(APPLIED_PRETRAGE);
  },
}));
