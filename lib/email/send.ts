import { resend, resendFrom } from "@/lib/email/resend";

import { welcomeEmailTemplate } from "@/lib/email/templates/welcome";
import { verificationEmailTemplate } from "@/lib/email/templates/verification";

type SendEmailParams = {
  to: string | string[];
  subject: string;
  html: string;
};

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams) {
  const recipients = Array.isArray(to) ? to : [to];

  const { data, error } = await resend.emails.send({
    from: resendFrom(),
    to: recipients,
    subject,
    html,
  });

  if (error) {
    console.error("PayNova email error:", error);

    throw new Error(error.message || "Unable to send email.");
  }

  return {
    success: true,
    id: data?.id ?? null,
  };
}

export async function sendWelcomeEmail(
  to: string,
  firstName: string,
) {
  const template = welcomeEmailTemplate({
    firstName,
  });

  return sendEmail({
    to,
    subject: template.subject,
    html: template.html,
  });
}

export async function sendVerificationEmail(
  to: string,
  firstName: string,
  verificationUrl: string,
) {
  const template = verificationEmailTemplate({
    firstName,
    verificationUrl,
  });

  return sendEmail({
    to,
    subject: template.subject,
    html: template.html,
  });
}