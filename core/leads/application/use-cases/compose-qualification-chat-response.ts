import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import { submitLeadQualification } from "@/core/leads/application/use-cases/submit-lead-qualification";
import type { LeadServiceCategory, LeadUrgency } from "@/core/leads/domain/lead";

type ChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

type QualificationTools = {
  leadRepository: LeadRepository;
  followUpRepository: FollowUpRepository;
  userId?: string | null;
  conversationId?: string | null;
};

type QualificationFields = {
  organizationContext: string | null;
  problemStatement: string | null;
  desiredOutcome: string | null;
  serviceCategory: LeadServiceCategory | null;
  urgency: LeadUrgency | null;
};

const missingFieldQuestions: Record<keyof QualificationFields, string> = {
  organizationContext: "What kind of organization or team is this for?",
  problemStatement: "What is the main problem you need to solve?",
  desiredOutcome: "What outcome do you want from the engagement?",
  serviceCategory: "Which support area is strongest right now: training, strategic advice, or development support?",
  urgency: "How urgent is this: ASAP, this month, this quarter, or are you still exploring?",
};

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function detectServiceCategory(text: string): LeadServiceCategory | null {
  if (/training|workshop|coach|coaching/i.test(text)) {
    return "training";
  }

  if (/strategy|strategic|roadmap|prioriti|direction|advisory/i.test(text)) {
    return "strategy";
  }

  if (/development|implement|platform|engineering|technical|frontend|build|web/i.test(text)) {
    return "development";
  }

  return null;
}

function detectUrgency(text: string): LeadUrgency | null {
  if (/\basap\b|urgent|immediately|right away/i.test(text)) {
    return "asap";
  }

  if (/this month|within a month/i.test(text)) {
    return "this_month";
  }

  if (/this quarter|next quarter|quarter/i.test(text)) {
    return "this_quarter";
  }

  if (/exploring|just looking|not urgent|later/i.test(text)) {
    return "exploring";
  }

  return null;
}

function extractByPatterns(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return normalizeText(match[1]);
    }
  }

  return null;
}

function detectOrganizationContext(text: string): string | null {
  return extractByPatterns(text, [
    /(?:we are|we're)\s+([^.!?]+)/i,
    /(?:our team is|my team is)\s+([^.!?]+)/i,
    /(?:i run|i lead|i'm with|i am with)\s+([^.!?]+)/i,
  ]);
}

function detectProblemStatement(text: string): string | null {
  return extractByPatterns(text, [
    /(?:struggling with|need help with|problem is|challenge is)\s+([^.!?]+)/i,
    /(?:we need|our team needs)\s+([^.!?]+)/i,
  ]);
}

function detectDesiredOutcome(text: string): string | null {
  return extractByPatterns(text, [
    /(?:want to|looking to|goal is to|need to)\s+([^.!?]+)/i,
    /so that\s+([^.!?]+)/i,
  ]);
}

function inferQualificationFields(messages: ChatHistoryMessage[]): QualificationFields {
  return messages.reduce<QualificationFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);

      return {
        organizationContext: detectOrganizationContext(text) ?? fields.organizationContext,
        problemStatement: detectProblemStatement(text) ?? fields.problemStatement,
        desiredOutcome: detectDesiredOutcome(text) ?? fields.desiredOutcome,
        serviceCategory: detectServiceCategory(text) ?? fields.serviceCategory,
        urgency: detectUrgency(text) ?? fields.urgency,
      };
    },
    {
      organizationContext: null,
      problemStatement: null,
      desiredOutcome: null,
      serviceCategory: null,
      urgency: null,
    },
  );
}

function getMissingFields(fields: QualificationFields): Array<keyof QualificationFields> {
  return (Object.keys(fields) as Array<keyof QualificationFields>).filter((key) => !fields[key]);
}

function isSaveQualificationMessage(message: string): boolean {
  return /save qualification|save this|yes save|capture this lead|save the lead/i.test(message);
}

function shouldEnterQualificationMode(message: string, history: ChatHistoryMessage[]): boolean {
  if (isSaveQualificationMessage(message)) {
    return true;
  }

  const lastAssistantMessage = [...history].reverse().find((entry) => entry.role === "assistant")?.content ?? "";

  return /team context|desired outcome|qualify|save qualification|point you to the strongest fit|strongest fit/i.test(lastAssistantMessage);
}

function buildQualificationSummary(fields: QualificationFields): string {
  return [
    "Qualification summary ready:",
    `- Organization/team context: ${fields.organizationContext}`,
    `- Primary problem: ${fields.problemStatement}`,
    `- Desired outcome: ${fields.desiredOutcome}`,
    `- Support area: ${fields.serviceCategory}`,
    `- Urgency: ${fields.urgency}`,
  ].join("\n");
}

async function hasExistingMatchingLead(fields: QualificationFields, tools: QualificationTools): Promise<boolean> {
  const leads = await tools.leadRepository.listAll();

  return leads.some((lead) =>
    lead.conversationId === (tools.conversationId ?? null) &&
    lead.userId === (tools.userId ?? null) &&
    lead.organizationContext === fields.organizationContext &&
    lead.problemStatement === fields.problemStatement &&
    lead.desiredOutcome === fields.desiredOutcome &&
    lead.serviceCategory === fields.serviceCategory &&
    lead.urgency === fields.urgency,
  );
}

export async function composeQualificationChatResponse(
  message: string,
  history: ChatHistoryMessage[],
  qualificationTools: QualificationTools,
): Promise<string | null> {
  if (!shouldEnterQualificationMode(message, history)) {
    return null;
  }

  const fields = inferQualificationFields(history);
  const missingFields = getMissingFields(fields);

  if (missingFields.length > 0) {
    return [
      "I’m asking a few short business questions so I can turn this into a useful lead summary instead of a vague request.",
      "",
      missingFieldQuestions[missingFields[0]],
    ].join("\n");
  }

  if (!isSaveQualificationMessage(message)) {
    return [
      buildQualificationSummary(fields),
      "",
      "Reply with 'save qualification' when you want me to capture this as a structured lead and create the follow-up record.",
    ].join("\n");
  }

  if (await hasExistingMatchingLead(fields, qualificationTools)) {
    return [
      "This qualification is already saved for the current conversation.",
      "",
      buildQualificationSummary(fields),
      "Next step: if you are ready to move forward, submit a next-step request from the sidebar.",
    ].join("\n");
  }

  const result = await submitLeadQualification(
    {
      conversationId: qualificationTools.conversationId ?? null,
      userId: qualificationTools.userId ?? null,
      organizationContext: fields.organizationContext!,
      problemStatement: fields.problemStatement!,
      desiredOutcome: fields.desiredOutcome!,
      serviceCategory: fields.serviceCategory!,
      urgency: fields.urgency!,
    },
    qualificationTools.leadRepository,
    qualificationTools.followUpRepository,
  );

  return [
    `Saved qualification: ${result.summary}`,
    `Follow-up state: ${result.followUp.state}`,
    "Next step: if you want, submit a next-step request so the owner can review the engagement and follow up directly.",
  ].join("\n\n");
}