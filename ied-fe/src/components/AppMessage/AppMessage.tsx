import { Alert, Collapse, Portal, Snackbar, Stack } from "@mui/material";
import { useState } from "react";
import { type Message, useMessageStore } from "../../store/message.store";

function MessageItem({ id, severity, text }: Message) {
  const [open, setOpen] = useState(true);
  const removeMessage = useMessageStore((state) => state.removeMessage);

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={(_event, reason) => {
        // The next click must not hide a message nobody has read yet.
        if (reason !== "clickaway") setOpen(false);
      }}
      slots={{ transition: Collapse }}
      slotProps={{ transition: { onExited: () => removeMessage(id) } }}
      sx={{ position: "static", pointerEvents: "auto" }}
    >
      <Alert
        severity={severity}
        variant="filled"
        onClose={() => setOpen(false)}
        sx={{ mt: 1 }}
      >
        {text}
      </Alert>
    </Snackbar>
  );
}

// The oldest is at the bottom: it closes first and the others drop down.
export default function AppMessage() {
  const messages = useMessageStore((state) => state.messages);

  if (messages.length === 0) return null;

  // An open dialog hides everything already on the page from screen readers, so
  // this is added to the end of the page only when there is a message.
  return (
    <Portal>
      <Stack
        sx={{
          position: "fixed",
          bottom: 24,
          left: 0,
          right: 0,
          zIndex: "snackbar",
          flexDirection: "column-reverse",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        {messages.map((message) => (
          <MessageItem key={message.id} {...message} />
        ))}
      </Stack>
    </Portal>
  );
}
