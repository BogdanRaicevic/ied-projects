import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MAILING_STATUS,
  type MailingStatus,
  type SettableMailingStatus,
} from "ied-shared";
import { useCallback, useEffect, useState } from "react";
import type { UseFormSetValue } from "react-hook-form";
import {
  addEmailToSuppressionList,
  fetchMailingStatus,
  removeEmailFromSuppressionList,
} from "../../api/email_suppression.api";
import { firmaKeys } from "../queryKeys";

const WARNINGS: Record<MailingStatus, string | null> = {
  SUBSCRIBED: null,
  HARD_BOUNCE:
    "Ovaj email je označen kao neispravan. Prijavite ga ponovo samo ako ste sigurni da je ispravan.",
  SPAM_COMPLAINT:
    "Ovaj email je u listi za suzbijanje SPAM_COMPLAINT. Ne možete ga prijaviti na mailing listu.",
  UNSUBSCRIBED: "Ovaj email je na listi za odjavu. Možete ga ponovo prijaviti.",
  INACTIVE:
    "Ovaj email je neaktivan (ne otvara naše mejlove). Možete ga ponovo prijaviti.",
};

export const useEmailSuppression = (
  email: string | undefined,
  mailingStatus: MailingStatus,
  setValue: UseFormSetValue<any>,
  opts: { autoInit?: boolean } = { autoInit: true },
) => {
  const queryClient = useQueryClient();
  // While a new email is typed, mailingStatus still belongs to the previous one.
  const [checkedEmail, setCheckedEmail] = useState<string>();
  const suppressionWarning =
    email && email === checkedEmail ? WARNINGS[mailingStatus] : null;

  const handleEmailChange = useCallback(async () => {
    if (!email) return;

    try {
      // Status follows the email, also one typed but not saved yet.
      setValue("mailing_status", await fetchMailingStatus(email));
      setCheckedEmail(email);
    } catch {
      // Keeps the last known status; the BE sets the real one on save.
    }
  }, [email, setValue]);

  const { mutate: changeMailingList, isPending } = useMutation({
    mutationFn: ({
      emailToChange,
      status,
    }: {
      emailToChange: string;
      status: SettableMailingStatus;
    }) =>
      status === MAILING_STATUS.SUBSCRIBED
        ? removeEmailFromSuppressionList(emailToChange)
        : addEmailToSuppressionList(emailToChange, status),
    onSettled: async () => {
      await Promise.all([
        handleEmailChange(),
        // One email can belong to multiple firme/zaposleni.
        queryClient.invalidateQueries({
          queryKey: firmaKeys.all,
          refetchType: "all",
        }),
      ]);
    },
  });

  const handleMailingListChange = useCallback(
    (status: SettableMailingStatus) => {
      // The control is hidden without an email and locked for spam; the BE
      // refuses spam too (409).
      if (!email) return;

      changeMailingList({ emailToChange: email, status });
    },
    [email, changeMailingList],
  );

  // optional automatic re-check on email change
  useEffect(() => {
    if (opts.autoInit && email) {
      handleEmailChange();
    }
  }, [email, opts.autoInit, handleEmailChange]);

  // helper to wrap original onBlur from react-hook-form
  const withEmailBlur = (original?: (e: any) => void) => {
    return async (e: any) => {
      original?.(e);
      await handleEmailChange();
    };
  };

  return {
    suppressionWarning,
    handleMailingListChange,
    handleEmailChange,
    isPending,
    withEmailBlur,
  };
};
