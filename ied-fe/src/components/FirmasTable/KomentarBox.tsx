import { Box } from "@mui/material";
import type { ReactNode } from "react";

// column-reverse starts the scroll at the bottom, where the newest comments are
export const KomentarBox = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column-reverse",
      maxHeight: 120,
      overflowY: "auto",
    }}
  >
    <div>{children}</div>
  </Box>
);
