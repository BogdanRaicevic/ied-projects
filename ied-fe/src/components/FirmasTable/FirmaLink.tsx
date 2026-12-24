import BusinessIcon from "@mui/icons-material/Business";
import { Icon, Link } from "@mui/material";

export const FirmaLink = ({ id, naziv }: { id?: string; naziv?: string }) => (
  <Link
    href={`/Firma/${id}`}
    target="_blank"
    rel="noopener noreferrer"
    sx={{ display: "inline-flex", alignItems: "center" }}
  >
    <Icon component={BusinessIcon} sx={{ fontSize: 20, marginRight: 0.5 }} />
    {naziv}
  </Link>
);
