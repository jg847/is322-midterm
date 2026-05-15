import { getCurrentDateTime, type CurrentDateTimeResult } from "@/lib/current-date-time";
import { composeBookingChatResponse } from "@/core/booking/application/use-cases/compose-booking-chat-response";
import { composeCalculatorResponse, looksLikeCalculatorQuery } from "@/core/calculator/application/use-cases/compose-calculator-response";
import { composeCaseStudyResponse, looksLikeCaseStudyQuery } from "@/core/case-studies/application/use-cases/compose-case-study-response";
import { composeRoiEstimatorResponse } from "@/core/estimators/application/use-cases/compose-roi-estimator-response";
import { composeAboutServicesResponse } from "@/core/services/application/use-cases/compose-about-services-response";
import { composeBusinessFitResponse } from "@/core/services/application/use-cases/match-business-need";
import { composePricingPackagingResponse } from "@/core/services/application/use-cases/compose-pricing-packaging-response";
import { composeQualificationChatResponse } from "@/core/leads/application/use-cases/compose-qualification-chat-response";
import { mcpToolRegistry } from "@/mcp/tool-registry";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import { extractLocationFromChat, looksLikeLocationQualifiedQuery } from "@/lib/location-extraction";

import type { ChatModel } from "../ports/chat-model";

export type ChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatCompletion = {
  content: string;
  source:
    | {
        type: "tool";
        toolName:
          | "calculator"
          | "case_studies"
          | "current_date_time"
          | "mcp_example"
          | "about_services"
          | "business_fit"
          | "pricing_packaging"
          | "roi_estimator"
          | "lead_qualification"
          | "booking_intake";
      }
    | {
        type: "provider";
        provider: "anthropic";
        model: string;
      }
    | {
        type: "fallback";
        reason: "provider_not_configured" | "provider_empty_response" | "provider_unavailable";
      };
};

export type CreateChatCompletionDependencies = {
  chatModel: ChatModel | null;
  getDateTime?: (input: { timezone?: string; locale?: string }) => CurrentDateTimeResult;
  conversationHistory?: ChatHistoryMessage[];
  qualificationTools?: {
    leadRepository: LeadRepository;
    followUpRepository: FollowUpRepository;
    userId?: string | null;
    conversationId?: string | null;
  };
  bookingTools?: {
    bookingIntakeRepository: BookingIntakeRepository;
    leadRepository: LeadRepository;
    followUpRepository: FollowUpRepository;
    userId?: string | null;
    conversationId?: string | null;
  };
  userContext?: {
    username?: string | null;
  };
};

function looksLikeDateQuery(message: string): boolean {
  return /\b(time|date|today|timezone|clock|what day|what time)\b/i.test(message);
}

function looksLikeAboutServicesQuery(message: string): boolean {
  return /(who are you|what do you do|what services|do you provide|can you help with strategy|development support|training for teams|contact|reach you|email|trust|tell me about (?:your )?(?:training|strategy|development) service|about (?:your )?(?:training|strategy|development) service)/i.test(message);
}

function looksLikeBusinessFitQuery(message: string): boolean {
  return /(which service|best fit|fit our|fit a company|we need|our team needs|looking for|recommend|what should we look at|implementation help|strategic advice|product thinking)/i.test(message);
}

function looksLikePricingPackagingQuery(message: string): boolean {
  return /(price|pricing|cost|package|packages|retainer|starting at|quote|estimate|estimated range|compare .*package|how much)/i.test(message);
}

function looksLikeRoiEstimatorQuery(message: string): boolean {
  return /(roi|return on investment|cost of delay|opportunity cost|hours saved|time saved|timeline estimate|estimate .*timeline|delivery timeline|capacity hours per week|decision value|improved decision)/i.test(message);
}

function listAvailableToolNames(): string[] {
  return mcpToolRegistry.flatMap((entry) => entry.toolNames);
}

function buildRegistrySummaryLines(): string[] {
  return mcpToolRegistry.map((entry) => {
    return `- ${entry.serverId}: ${entry.toolNames.join(", ")} (${entry.npmScript})`;
  });
}

function buildMcpExample(): ChatCompletion {
  const primaryExample = mcpToolRegistry.find((entry) => entry.serverId === "date-time") ?? mcpToolRegistry[0];
  const exampleArguments = primaryExample?.serverId === "date-time"
    ? '{ "timezone": "America/New_York", "locale": "en-US" }'
    : "{}";

  return {
    content: [
      "Example MCP call:",
      "{",
      `  "name": "${primaryExample?.toolNames[0] ?? "current_date_time"}",`,
      `  "arguments": ${exampleArguments}`,
      "}",
      "",
      "Available deterministic MCP servers and tools:",
      ...buildRegistrySummaryLines(),
      "",
      "Registry API: GET /api/mcp/tools",
    ].join("\n"),
    source: {
      type: "tool",
      toolName: "mcp_example",
    },
  };
}

function buildFallbackCompletion(): ChatCompletion {
  const toolNames = listAvailableToolNames().join(", ");

  return {
    content: [
      "The broader provider-backed assistant path is not configured right now, but the deterministic tool surfaces are still available.",
      `Available MCP-style tools: ${toolNames}.`,
      "Ask about training, strategy, development support, case studies, pricing/packages, ROI or timeline estimates, contact paths, calculations, or timezone-aware date/time values.",
      "Registry API: GET /api/mcp/tools. Set ANTHROPIC_API_KEY to enable broader Anthropic-backed chat replies.",
    ].join("\n\n"),
    source: {
      type: "fallback",
      reason: "provider_not_configured",
    },
  };
}

function buildDateTimeCompletion(message: string, getDateTime: NonNullable<CreateChatCompletionDependencies["getDateTime"]>): ChatCompletion {
  const location = extractLocationFromChat(message);
  const timezone = location.timezone ?? undefined;

  if (!timezone && looksLikeLocationQualifiedQuery(message)) {
    return {
      content: [
        `I could not resolve ${location.rawLocation ? `"${location.rawLocation}"` : "that location"} to a timezone reliably.`,
        "Ask with an IANA timezone such as America/Guayaquil, or use a city/location I recognize such as Quito, Ecuador.",
      ].join(" "),
      source: {
        type: "tool",
        toolName: "current_date_time",
      },
    };
  }

  const result = getDateTime({ timezone, locale: "en-US" });

  return {
    content: [
      `Current date and time for ${result.timezone}:`,
      result.dateTime,
      `ISO: ${result.iso}`,
    ].join("\n"),
    source: {
      type: "tool",
      toolName: "current_date_time",
    },
  };
}

export async function createChatCompletion(
  message: string,
  dependencies: CreateChatCompletionDependencies,
): Promise<ChatCompletion> {
  const getDateTime = dependencies.getDateTime ?? getCurrentDateTime;
  const conversationHistory = dependencies.conversationHistory ?? [{ role: "user", content: message }];

  if (/mcp tool|example mcp|tool request/i.test(message)) {
    return buildMcpExample();
  }

  if (looksLikeCalculatorQuery(message)) {
    const calculatorResponse = composeCalculatorResponse(message);

    if (calculatorResponse) {
      return {
        content: calculatorResponse,
        source: {
          type: "tool",
          toolName: "calculator",
        },
      };
    }
  }

  if (looksLikeDateQuery(message)) {
    return buildDateTimeCompletion(message, getDateTime);
  }

  if (dependencies.qualificationTools) {
    const qualificationResponse = await composeQualificationChatResponse(
      message,
      conversationHistory,
      dependencies.qualificationTools,
    );

    if (qualificationResponse) {
      return {
        content: qualificationResponse,
        source: {
          type: "tool",
          toolName: "lead_qualification",
        },
      };
    }
  }

  if (dependencies.bookingTools) {
    const bookingResponse = await composeBookingChatResponse(message, conversationHistory, dependencies.bookingTools);

    if (bookingResponse) {
      return {
        content: bookingResponse,
        source: {
          type: "tool",
          toolName: "booking_intake",
        },
      };
    }
  }

  if (looksLikeRoiEstimatorQuery(message)) {
    const roiResponse = await composeRoiEstimatorResponse(message, conversationHistory);

    if (roiResponse) {
      return {
        content: roiResponse,
        source: {
          type: "tool",
          toolName: "roi_estimator",
        },
      };
    }
  }

  if (looksLikeCaseStudyQuery(message)) {
    const caseStudyResponse = composeCaseStudyResponse(message);

    if (caseStudyResponse) {
      return {
        content: caseStudyResponse,
        source: {
          type: "tool",
          toolName: "case_studies",
        },
      };
    }
  }

  if (looksLikePricingPackagingQuery(message)) {
    return {
      content: composePricingPackagingResponse(message),
      source: {
        type: "tool",
        toolName: "pricing_packaging",
      },
    };
  }

  if (looksLikeAboutServicesQuery(message)) {
    return {
      content: composeAboutServicesResponse(message),
      source: {
        type: "tool",
        toolName: "about_services",
      },
    };
  }

  if (looksLikeBusinessFitQuery(message)) {
    return {
      content: composeBusinessFitResponse(message),
      source: {
        type: "tool",
        toolName: "business_fit",
      },
    };
  }

  if (!dependencies.chatModel) {
    return buildFallbackCompletion();
  }

  let reply;

  try {
    reply = await dependencies.chatModel.generateReply(message, dependencies.userContext);
  } catch {
    return {
      content: [
        "The provider-backed assistant is temporarily unavailable, so I could not complete that open-ended request right now.",
        "The deterministic tool surfaces are still available for date/time, calculations, services, pricing, ROI, and case studies.",
      ].join("\n\n"),
      source: {
        type: "fallback",
        reason: "provider_unavailable",
      },
    };
  }

  const content = reply.text.trim();

  if (!content) {
    return {
      content: "Anthropic returned an empty text response.",
      source: {
        type: "fallback",
        reason: "provider_empty_response",
      },
    };
  }

  return {
    content,
    source: {
      type: "provider",
      provider: reply.provider,
      model: reply.model,
    },
  };
}