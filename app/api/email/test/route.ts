import { NextResponse } from "next/server";

import {
  resend,
  resendFrom,
} from "@/lib/email/resend";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim()
        : "";

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email address is required.",
        },
        { status: 400 },
      );
    }

    const { data, error } =
      await resend.emails.send({
        from: resendFrom(),
        to: [email],
        subject: "PayNova Email Test",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 30px; border: 1px solid #e2eae4; border-radius: 20px;">
            <h1 style="color: #168a45;">
              PayNova
            </h1>

            <h2>
              Email delivery is working 🎉
            </h2>

            <p style="color: #68766e; line-height: 1.7;">
              This is a test email from your PayNova
              application.
            </p>

            <div style="padding: 15px; background: #e8f7ec; border-radius: 12px; color: #168a45; font-weight: bold;">
              Resend is connected successfully.
            </div>

            <p style="margin-top: 30px; color: #9aa59e; font-size: 13px;">
              PayNova
            </p>
          </div>
        `,
      });

    if (error) {
      console.error("Resend error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Email sent successfully.",
      id: data?.id ?? null,
    });
  } catch (error) {
    console.error("Email route error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to send test email.",
      },
      { status: 500 },
    );
  }
}