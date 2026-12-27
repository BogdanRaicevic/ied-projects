import { Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function NotFound({
  title,
  backTo,
  backLabel,
}: {
  title: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <Stack
      spacing={2}
      sx={{ alignItems: "center", textAlign: "center", mt: 8 }}
    >
      <Typography variant="h4" component="h1">
        {title}
      </Typography>
      <Typography color="text.secondary">
        Možda je u međuvremenu obrisano ili link nije ispravan.
      </Typography>
      <Button component={Link} to={backTo} variant="contained">
        {backLabel}
      </Button>
    </Stack>
  );
}
