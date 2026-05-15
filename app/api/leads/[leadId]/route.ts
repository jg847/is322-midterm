import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import type { LeadStatus } from "@/core/leads/domain/lead";
import { deleteLead } from "@/core/leads/application/use-cases/delete-lead";
import { updateLeadStatus } from "@/core/leads/application/use-cases/update-lead-status";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

const validStatuses: LeadStatus[] = ["draft", "qualified", "closed"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ leadId: string }> },
) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as { status?: string };

  if (!body.status || !validStatuses.includes(body.status as LeadStatus)) {
    return NextResponse.json({ error: "A valid lead status is required." }, { status: 400 });
  }

  const { leadId } = await context.params;

  try {
    const lead = await updateLeadStatus(leadId, body.status as LeadStatus, getLeadRepository());
    return NextResponse.json({ lead });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update lead status.";
    const status = message === "Lead record was not found." ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ leadId: string }> },
) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { leadId } = await context.params;
  const deleted = await deleteLead(leadId, session.userId, getLeadRepository(), getFollowUpRepository());

  if (!deleted) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, leadId });
}