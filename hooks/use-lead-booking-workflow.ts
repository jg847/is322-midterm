import { useState } from "react";

import type {
  BookingResult,
  BookingFormState,
  FollowUpState,
  LeadFormState,
  LeadResult,
  LeadServiceCategory,
} from "@/components/chat-app-shared";

type UseLeadBookingWorkflowOptions = {
  activeConversationId: string | null;
  appendAssistantMessage: (content: string) => void;
};

const initialLeadForm: LeadFormState = {
  organizationContext: "",
  problemStatement: "",
  desiredOutcome: "",
  serviceCategory: "training",
  urgency: "this_quarter",
};

const initialBookingForm: BookingFormState = {
  contactName: "",
  contactEmail: "",
  requestedService: "training",
  preferredNextStep: "consultation_call",
  availabilityNotes: "",
};

export function useLeadBookingWorkflow({
  activeConversationId,
  appendAssistantMessage,
}: UseLeadBookingWorkflowOptions) {
  const [leadForm, setLeadForm] = useState<LeadFormState>(initialLeadForm);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadSuccess, setLeadSuccess] = useState<string | null>(null);
  const [latestLead, setLatestLead] = useState<LeadResult | null>(null);
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  const [bookingForm, setBookingForm] = useState<BookingFormState>(initialBookingForm);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [latestBooking, setLatestBooking] = useState<BookingResult | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  async function submitLead() {
    if (isSubmittingLead) {
      return;
    }

    setLeadError(null);
    setLeadSuccess(null);
    setIsSubmittingLead(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId: activeConversationId,
          ...leadForm,
        }),
      });

      const payload = (await response.json()) as {
        lead?: { leadId: string; serviceCategory: LeadServiceCategory };
        summary?: string;
        followUp?: { state: FollowUpState };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to save your qualification details.");
      }

      const summary = payload.summary ?? "Lead qualification saved.";
      if (payload.lead) {
        setLatestLead(payload.lead);
        setBookingForm((current) => ({
          ...current,
          requestedService: payload.lead?.serviceCategory ?? current.requestedService,
        }));
      }

      setLeadSuccess(summary);
      setBookingSuccess(null);
      appendAssistantMessage(
        `${summary}\n\nCurrent follow-up state: ${payload.followUp?.state ?? "awaiting_response"}. If you'd like, continue the chat and I can help shape the next step from here.`,
      );
      setLeadForm(initialLeadForm);
    } catch (error) {
      setLeadError(error instanceof Error ? error.message : "Unable to save your qualification details.");
    } finally {
      setIsSubmittingLead(false);
    }
  }

  async function submitBookingIntakeRequest() {
    if (isSubmittingBooking) {
      return;
    }

    setBookingError(null);
    setBookingSuccess(null);
    setIsSubmittingBooking(true);

    try {
      const response = await fetch("/api/booking-intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadId: latestLead?.leadId ?? null,
          conversationId: activeConversationId,
          ...bookingForm,
        }),
      });

      const payload = (await response.json()) as {
        intake?: { intakeId: string; requestedService: LeadServiceCategory };
        message?: string;
        followUp?: { state: string };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to submit your request.");
      }

      const message = payload.message ?? "Your request has been submitted.";
      if (payload.intake) {
        setLatestBooking(payload.intake);
      }
      setBookingSuccess(message);
      appendAssistantMessage(
        `${message}\n\nCurrent follow-up state: ${payload.followUp?.state ?? "awaiting_response"}. The owner can now review your request and follow up with you directly.`,
      );
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : "Unable to submit your request.");
    } finally {
      setIsSubmittingBooking(false);
    }
  }

  async function deleteLatestLead() {
    if (!latestLead || isSubmittingLead) {
      return;
    }

    setLeadError(null);
    setLeadSuccess(null);
    setIsSubmittingLead(true);

    try {
      const response = await fetch(`/api/leads/${latestLead.leadId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { deleted?: boolean; error?: string };

      if (!response.ok || !payload.deleted) {
        throw new Error(payload.error ?? "Unable to delete your lead qualification.");
      }

      setLatestLead(null);
      setLeadSuccess("Your saved qualification has been deleted.");
      appendAssistantMessage("Your saved qualification has been deleted.");
    } catch (error) {
      setLeadError(error instanceof Error ? error.message : "Unable to delete your lead qualification.");
    } finally {
      setIsSubmittingLead(false);
    }
  }

  async function deleteLatestBooking() {
    if (!latestBooking || isSubmittingBooking) {
      return;
    }

    setBookingError(null);
    setBookingSuccess(null);
    setIsSubmittingBooking(true);

    try {
      const response = await fetch(`/api/booking-intake/${latestBooking.intakeId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { deleted?: boolean; error?: string };

      if (!response.ok || !payload.deleted) {
        throw new Error(payload.error ?? "Unable to delete your booking request.");
      }

      setLatestBooking(null);
      setBookingSuccess("Your booking request has been deleted.");
      appendAssistantMessage("Your booking request has been deleted.");
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : "Unable to delete your booking request.");
    } finally {
      setIsSubmittingBooking(false);
    }
  }

  return {
    leadForm,
    leadError,
    leadSuccess,
    latestLead,
    isSubmittingLead,
    bookingForm,
    bookingError,
    bookingSuccess,
    latestBooking,
    isSubmittingBooking,
    setLeadForm,
    setBookingForm,
    submitLead,
    submitBookingIntakeRequest,
    deleteLatestLead,
    deleteLatestBooking,
  };
}