import { Box, Dialog, DialogContent, DialogTitle } from "@mui/material";
import type { ZaposleniType } from "ied-shared";
import { ZaposleniForm } from "../Zaposleni/ZaposleniForm";

type ZaposleniDialogProps = {
  zaposleni?: ZaposleniType;
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<ZaposleniType>) => void;
  isSaving: boolean;
};

const ZaposleniDialog: React.FC<ZaposleniDialogProps> = ({
  zaposleni,
  open,
  onClose,
  onSubmit,
  isSaving,
}) => {
  return (
    <Dialog
      open={open}
      // Closing mid-save would let the old request's callbacks hit a reopened dialog.
      onClose={isSaving ? undefined : onClose}
      maxWidth="lg"
    >
      <DialogTitle>Zaposleni</DialogTitle>
      <DialogContent>
        <Box sx={{ p: 2 }}>
          <ZaposleniForm
            zaposleni={zaposleni}
            onSubmit={onSubmit}
            isSaving={isSaving}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ZaposleniDialog;
