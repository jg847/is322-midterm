import { NextRequest, NextResponse } from "next/server";

import { submitBookingIntake } from "@/core/booking/application/use-cases/submit-booking-intake";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    leadId?: unknown;
    conversationId?: unknown;
    contactName?: unknown;
    contactEmail?: unknown;
    requestedService?: unknown;
    preferredNextStep?: unknown;
    availabilityNotes?: unknown;
  };

  if (body.leadId !== undefined && body.leadId !== null && typeof body.leadId !== "string") {
    return NextResponse.json({ error: "leadId must be a string when provided." }, { status: 400 });
  }

  if (body.conversationId !== undefined && body.conversationId !== null && typeof body.conversationId !== "string") {
    return NextResponse.json({ error: "conversationId must be a string when provided." }, { status: 400 });
  }

  if (
    (body.contactName !== undefined && body.contactName !== null && typeof body.contactName !== "string") ||
    typeof body.contactEmail !== "string" ||
    typeof body.requestedService !== "string" ||
    typeof body.preferredNextStep !== "string" ||
    (body.availabilityNotes !== undefined && body.availabilityNotes !== null && typeof body.availabilityNotes !== "string")
  ) {
    return NextResponse.json({ error: "Booking intake payload is incomplete." }, { status: 400 });
  }

  try {
    const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

    const result = await submitBookingIntake(
      {
        leadId: body.leadId,
        conversationId: body.conversationId,
        userId: session.isAuthenticated ? session.userId : null,
        contactName: body.contactName ?? null,
        contactEmail: body.contactEmail,
        requestedService: body.requestedService as "training" | "strategy" | "development",
        preferredNextStep: body.preferredNextStep as
          | "consultation_call"
          | "project_discussion"
          | "training_follow_up"
          | "email_follow_up",
        availabilityNotes: body.availabilityNotes ?? null,
      },
      getBookingIntakeRepository(),
      getFollowUpRepository(),
    );

    return NextResponse.json({
      intake: result.intake,
      followUp: result.followUp,
      message: result.message,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit booking intake.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}