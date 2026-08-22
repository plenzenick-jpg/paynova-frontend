import { NextResponse } from "next/server";

import { sendWelcomeEmail } from "@/lib/email/send";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim()
        : "";

    const firstName =
      typeof body.firstName === "string"
        ? body.firstName.trim()
        : "there";

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email address is required.",
        },
        { status: 400 },
      );
    }

    const result = await sendWelcomeEmail(
      email,
      firstName,
    );

    return NextResponse.json({
      success: true,
      message: "Welcome email sent successfully.",
      id: result.id,
    });
  } catch (error) {
    console.error(
      "Welcome email test error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to send welcome email.",
      },
      { status: 500 },
    );
  }
}