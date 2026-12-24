// The server adds PRIJAVA and contact lines at the end of a komentar.
export const keepAddedLines = (typed: string, before: string, after: string) =>
  after.startsWith(before) ? typed + after.slice(before.length) : typed;
