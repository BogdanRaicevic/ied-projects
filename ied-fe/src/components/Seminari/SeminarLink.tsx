import { Link } from "@mui/material";

export const SeminarLink = ({ id, naziv }: { id?: string; naziv: string }) => (
  <Link href={`/seminar/${id}`} target="_blank" rel="noopener noreferrer">
    {naziv}
  </Link>
);
