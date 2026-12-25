import {
  MAILING_STATUS,
  type ParametriPretrage,
  ParametriPretrageSchema,
} from "ied-shared";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Pagination = {
  pageIndex: number;
  pageSize: number;
};

type PretragaStore = {
  // The only copy: the inputs, tables, export and "Zapamti pretragu" all use it.
  filters: ParametriPretrage;
  pagination: Pagination;
  zaposleniPagination: Pagination;
  setFilter: (change: ParametriPretrage) => void;
  replaceFilters: (filters: ParametriPretrage) => void;
  setPaginationParameters: (pagination: Pagination) => void;
  setZaposleniPagination: (pagination: Pagination) => void;
};

const defaultPagination = {
  pageIndex: 0,
  pageSize: 50,
};
const firstPage = {
  pagination: defaultPagination,
  zaposleniPagination: defaultPagination,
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

export const usePretragaStore = create<PretragaStore>()(
  persist(
    (set) => ({
      filters: defaultPretrageParameters,
      ...firstPage,
      setFilter: (change) =>
        set((state) => ({
          filters: { ...state.filters, ...change },
          ...firstPage,
        })),
      // Starts from the defaults: a filter missing in a saved pretraga must not
      // keep its previous value.
      replaceFilters: (filters) =>
        set({
          filters: { ...defaultPretrageParameters, ...filters },
          ...firstPage,
        }),
      setPaginationParameters: (pagination) => set({ pagination }),
      setZaposleniPagination: (zaposleniPagination) =>
        set({ zaposleniPagination }),
    }),
    {
      // Chrome drops inactive tabs on weak devices; without this backup staff
      // lose their filters and page.
      name: "pretraga",
      merge: (saved, current) => {
        const backup = saved as Partial<PretragaStore> | undefined;
        const filters = ParametriPretrageSchema.safeParse(backup?.filters);
        // Nothing saved, or saved by an older app version: start over.
        if (!filters.success) return current;
        return {
          ...current,
          ...backup,
          filters: { ...defaultPretrageParameters, ...filters.data },
        };
      },
    },
  ),
);
