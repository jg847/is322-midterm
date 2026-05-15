import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { submitLeadQualification } from "@/core/leads/application/use-cases/submit-lead-qualification";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    conversationId?: unknown;
    organizationContext?: unknown;
    problemStatement?: unknown;
    desiredOutcome?: unknown;
    serviceCategory?: unknown;
    urgency?: unknown;
  };

  if (body.conversationId !== undefined && body.conversationId !== null && typeof body.conversationId !== "string") {
    return NextResponse.json({ error: "conversationId must be a string when provided." }, { status: 400 });
  }

  if (
    typeof body.organizationContext !== "string" ||
    typeof body.problemStatement !== "string" ||
    typeof body.desiredOutcome !== "string" ||
    typeof body.serviceCategory !== "string" ||
    typeof body.urgency !== "string"
  ) {
    return NextResponse.json({ error: "Lead qualification payload is incomplete." }, { status: 400 });
  }

  try {
    const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

    const result = await submitLeadQualification(
      {
        conversationId: body.conversationId,
        userId: session.isAuthenticated ? session.userId : null,
        organizationContext: body.organizationContext,
        problemStatement: body.problemStatement,
        desiredOutcome: body.desiredOutcome,
        serviceCategory: body.serviceCategory as "training" | "strategy" | "development",
        urgency: body.urgency as "asap" | "this_month" | "this_quarter" | "exploring",
      },
      getLeadRepository(),
      getFollowUpRepository(),
    );

    return NextResponse.json({
      lead: result.lead,
      summary: result.summary,
      followUp: result.followUp,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit lead qualification.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}