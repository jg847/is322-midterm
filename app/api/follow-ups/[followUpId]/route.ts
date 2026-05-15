import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { updateFollowUpState } from "@/core/follow-up/application/use-cases/update-follow-up-state";
import type { FollowUpState } from "@/core/follow-up/domain/follow-up";

export const runtime = "nodejs";

const validStates: FollowUpState[] = ["submitted", "validated", "owner_notified", "awaiting_response", "closed"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ followUpId: string }> },
) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as { state?: string };

  if (!body.state || !validStates.includes(body.state as FollowUpState)) {
    return NextResponse.json({ error: "A valid follow-up state is required." }, { status: 400 });
  }

  const { followUpId } = await context.params;

  try {
    const followUp = await updateFollowUpState(followUpId, body.state as FollowUpState, getFollowUpRepository());
    return NextResponse.json({ followUp });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update follow-up state.";
    const status = message === "Follow-up record was not found." ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}