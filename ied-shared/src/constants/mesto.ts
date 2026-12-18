export const MESTO_TIP = {
  drzava: "drzava",
  region: "region",
  grad: "grad",
  mesto: "mesto",
} as const;

export type MestoTip = keyof typeof MESTO_TIP;
