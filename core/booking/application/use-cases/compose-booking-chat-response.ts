import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { BookingPreferredNextStep, BookingRequestedService } from "@/core/booking/domain/booking-intake";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import { submitBookingIntake } from "@/core/booking/application/use-cases/submit-booking-intake";

type ChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

type BookingTools = {
  bookingIntakeRepository: BookingIntakeRepository;
  followUpRepository: FollowUpRepository;
  leadRepository: LeadRepository;
  userId?: string | null;
  conversationId?: string | null;
};

type BookingFields = {
  contactName: string | null;
  contactEmail: string | null;
  requestedService: BookingRequestedService | null;
  preferredNextStep: BookingPreferredNextStep | null;
  availabilityNotes: string | null;
};

const missingFieldQuestions: Record<"requestedService" | "preferredNextStep" | "contactEmail", string> = {
  requestedService: "Which service should this request focus on: training, strategy, or development?",
  preferredNextStep:
    "What next step do you want: consultation call, project discussion, training follow-up, or email follow-up?",
  contactEmail: "What email should the owner use for follow-up?",
};

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function detectRequestedService(text: string): BookingRequestedService | null {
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

function detectPreferredNextStep(text: string): BookingPreferredNextStep | null {
  if (/project discussion|discuss (the )?project|talk through (the )?project|scope/i.test(text)) {
    return "project_discussion";
  }

  if (/training follow.?up|follow up on training|workshop follow.?up/i.test(text)) {
    return "training_follow_up";
  }

  if (/email follow.?up|follow up by email|reply by email|email me/i.test(text)) {
    return "email_follow_up";
  }

  if (/consultation|consult|intro call|discovery call|call/i.test(text)) {
    return "consultation_call";
  }

  return null;
}

function detectContactEmail(text: string): string | null {
  const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0].toLowerCase() : null;
}

function detectContactName(text: string): string | null {
  const match = text.match(/(?:my name is|i am|i'm|this is)\s+([A-Za-z][A-Za-z .'-]{1,60})/i);
  return match?.[1] ? normalizeText(match[1]) : null;
}

function detectAvailabilityNotes(text: string): string | null {
  if (!/available|availability|free|schedule|calendar|next week|this week|morning|afternoon|evening/i.test(text)) {
    return null;
  }

  return normalizeText(text);
}

function inferBookingFields(messages: ChatHistoryMessage[]): BookingFields {
  return messages.reduce<BookingFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);

      return {
        contactName: detectContactName(text) ?? fields.contactName,
        contactEmail: detectContactEmail(text) ?? fields.contactEmail,
        requestedService: detectRequestedService(text) ?? fields.requestedService,
        preferredNextStep: detectPreferredNextStep(text) ?? fields.preferredNextStep,
        availabilityNotes: detectAvailabilityNotes(text) ?? fields.availabilityNotes,
      };
    },
    {
      contactName: null,
      contactEmail: null,
      requestedService: null,
      preferredNextStep: null,
      availabilityNotes: null,
    },
  );
}

function getMissingFields(fields: BookingFields): Array<keyof typeof missingFieldQuestions> {
  return (["requestedService", "preferredNextStep", "contactEmail"] as const).filter((key) => !fields[key]);
}

function isSaveBookingMessage(message: string): boolean {
  return /submit booking request|save booking|book this|submit this request|yes submit/i.test(message);
}

function hasBookingIntent(message: string): boolean {
  return /book|booking|consultation|intro call|discovery call|project discussion|next-step request|follow up directly|talk to you|speak with you/i.test(
    message,
  );
}

function shouldEnterBookingMode(message: string, history: ChatHistoryMessage[]): boolean {
  if (isSaveBookingMessage(message) || hasBookingIntent(message)) {
    return true;
  }

  const userHistoryShowsBookingIntent = history.some(
    (entry) => entry.role === "user" && hasBookingIntent(entry.content),
  );

  if (userHistoryShowsBookingIntent) {
    return true;
  }

  const lastAssistantMessage = [...history].reverse().find((entry) => entry.role === "assistant")?.content ?? "";

  return /what email should the owner use|which service should this request focus on|what next step do you want|booking request summary ready|submit booking request/i.test(
    lastAssistantMessage,
  );
}

function buildBookingSummary(fields: BookingFields): string {
  return [
    "Booking request summary ready:",
    `- Contact name: ${fields.contactName ?? "Not provided yet"}`,
    `- Contact email: ${fields.contactEmail}`,
    `- Service: ${fields.requestedService}`,
    `- Preferred next step: ${fields.preferredNextStep?.replace(/_/g, " ")}`,
    `- Availability notes: ${fields.availabilityNotes ?? "Not provided yet"}`,
  ].join("\n");
}

async function findRelevantLeadId(fields: BookingFields, tools: BookingTools): Promise<string | null> {
  const leads = await tools.leadRepository.listAll();
  const matchingConversationLead = [...leads]
    .reverse()
    .find((lead) => tools.conversationId && lead.conversationId === tools.conversationId);

  if (matchingConversationLead) {
    return matchingConversationLead.leadId;
  }

  const matchingUserLead = [...leads].reverse().find((lead) => tools.userId && lead.userId === tools.userId);
  if (matchingUserLead) {
    return matchingUserLead.leadId;
  }

  if (fields.requestedService) {
    const matchingServiceLead = [...leads]
      .reverse()
      .find((lead) => lead.serviceCategory === fields.requestedService && lead.userId === (tools.userId ?? null));

    if (matchingServiceLead) {
      return matchingServiceLead.leadId;
    }
  }

  return null;
}

async function hasExistingMatchingBooking(fields: BookingFields, tools: BookingTools): Promise<boolean> {
  const bookings = await tools.bookingIntakeRepository.listAll();

  return bookings.some((booking) =>
    booking.conversationId === (tools.conversationId ?? null) &&
    booking.userId === (tools.userId ?? null) &&
    booking.contactEmail === fields.contactEmail &&
    booking.requestedService === fields.requestedService &&
    booking.preferredNextStep === fields.preferredNextStep &&
    booking.availabilityNotes === fields.availabilityNotes,
  );
}

export async function composeBookingChatResponse(
  message: string,
  history: ChatHistoryMessage[],
  bookingTools: BookingTools,
): Promise<string | null> {
  if (!shouldEnterBookingMode(message, history)) {
    return null;
  }

  const fields = inferBookingFields(history);
  const missingFields = getMissingFields(fields);

  if (missingFields.length > 0) {
    return [
      "I’m collecting the minimum booking details so the owner gets a concrete next-step request instead of a vague chat transcript.",
      "",
      missingFieldQuestions[missingFields[0]],
    ].join("\n");
  }

  if (!isSaveBookingMessage(message)) {
    return [
      buildBookingSummary(fields),
      "",
      "If you want to add a contact name or availability window, send that now. Otherwise reply with 'submit booking request' and I’ll save it and create the follow-up record.",
    ].join("\n");
  }

  if (await hasExistingMatchingBooking(fields, bookingTools)) {
    return [
      "This booking request is already saved for the current conversation.",
      "",
      buildBookingSummary(fields),
      "The owner follow-up queue already has this request.",
    ].join("\n");
  }

  const result = await submitBookingIntake(
    {
      leadId: await findRelevantLeadId(fields, bookingTools),
      conversationId: bookingTools.conversationId ?? null,
      userId: bookingTools.userId ?? null,
      contactName: fields.contactName,
      contactEmail: fields.contactEmail!,
      requestedService: fields.requestedService!,
      preferredNextStep: fields.preferredNextStep!,
      availabilityNotes: fields.availabilityNotes,
    },
    bookingTools.bookingIntakeRepository,
    bookingTools.followUpRepository,
  );

  return [
    `Saved booking request: ${result.message}`,
    `Follow-up state: ${result.followUp.state}`,
    "The owner can now review the request from the dashboard follow-up queue.",
  ].join("\n\n");
}