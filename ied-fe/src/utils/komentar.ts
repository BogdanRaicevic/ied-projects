// The server adds PRIJAVA and contact lines at the end of a komentar.
export const keepAddedLines = (
  typed: string,
  before: string,
  after: string,
) => {
  const added = after.startsWith(before) ? after.slice(before.length) : "";
  // A rolled back update can bring the same line in twice.
  return typed.endsWith(added) ? typed : typed + added;
};
