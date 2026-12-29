import type { MailingStatus, SetSuppressedEmail } from "ied-shared";
import axiosInstanceWithAuth from "./interceptors/auth";

export const addEmailToSuppressionList = async (
  email: string,
  reason: SetSuppressedEmail["reason"],
) => {
  const suppressedEmail: SetSuppressedEmail = { email, reason };

  const response = await axiosInstanceWithAuth.put(
    `/api/email-suppression/add-email`,
    suppressedEmail,
  );
  return {
    data: response.data,
    status: response.status,
  };
};

export const removeEmailFromSuppressionList = async (email: string) => {
  const response = await axiosInstanceWithAuth.delete(
    `/api/email-suppression/remove-email`,
    { data: { email } },
  );
  return {
    data: response.data,
    status: response.status,
  };
};

export const fetchMailingStatus = async (
  email: string,
): Promise<MailingStatus> => {
  const response = await axiosInstanceWithAuth.get(
    `/api/email-suppression/check-status`,
    { params: { email } },
  );

  return response.data;
};
