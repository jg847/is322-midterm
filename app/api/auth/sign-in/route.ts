import { NextRequest, NextResponse } from "next/server";

import { requestSignInCode } from "@/core/auth/application/use-cases/request-sign-in-code";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getVerificationEmailSender } from "@/core/auth/infrastructure/smtp-verification-email-sender";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: unknown };

  if (typeof body.email !== "string") {
    return NextResponse.json({ error: "email must be a string." }, { status: 400 });
  }

  try {
    const result = await requestSignInCode(body.email, getAuthRepository(), getVerificationEmailSender());

    return NextResponse.json({
      verificationRequested: true,
      email: result.email,
      expiresAt: result.expiresAt,
      previewCode: result.previewCode,
      message: result.emailSent
        ? result.previewCode
          ? "Verification code sent to your email. A preview code is also shown in this environment."
          : "Verification code sent to your email address."
        : result.previewCode
          ? "Verification code generated. Use the preview code below to finish sign-in in this environment."
          : "No verification mail provider is configured for this environment.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}