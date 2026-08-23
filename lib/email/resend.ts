import { Resend } from "resend";

const DEFAULT_FROM =
  "PayNova <onboarding@resend.dev>";

export function getResendClient(): Resend {
  const apiKey =
    process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not configured.",
    );
  }

  return new Resend(apiKey);
}

export const resend = {
  get emails() {
    return getResendClient().emails;
  },
};

export function resendFrom(): string {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() ||
    DEFAULT_FROM
  );
}