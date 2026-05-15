import { describe, expect, it, vi } from "vitest";

import { createChatCompletion } from "@/core/chat/application/use-cases/create-chat-completion";

describe("chat orchestration", () => {
  it("returns registry-backed fallback help when provider chat is unavailable", async () => {
    const completion = await createChatCompletion("Tell me something unrelated.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "fallback", reason: "provider_not_configured" });
    expect(completion.content).toContain("Available MCP-style tools:");
    expect(completion.content).toContain("calculate_expression");
    expect(completion.content).toContain("estimate_roi");
    expect(completion.content).toContain("extract_location_from_chat");
    expect(completion.content).toContain("GET /api/mcp/tools");
  });

  it("returns a registry-backed MCP example response", async () => {
    const completion = await createChatCompletion("Show me an example MCP tool request.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "mcp_example" });
    expect(completion.content).toContain('"name": "current_date_time"');
    expect(completion.content).toContain("Available deterministic MCP servers and tools:");
    expect(completion.content).toContain("- roi: estimate_roi (mcp:roi)");
    expect(completion.content).toContain("- location-extractor: extract_location_from_chat (mcp:location-extractor)");
    expect(completion.content).toContain("Registry API: GET /api/mcp/tools");
  });

  it("routes symbol-based arithmetic to the calculator tool", async () => {
    const completion = await createChatCompletion("27 * 13", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "calculator" });
    expect(completion.content).toContain("27 × 13 = 351");
  });

  it("routes natural-language arithmetic to the calculator tool", async () => {
    const completion = await createChatCompletion("What is 42 divided by 6?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "calculator" });
    expect(completion.content).toContain("42 ÷ 6 = 7");
  });

  it("returns a clear division-by-zero calculator error", async () => {
    const completion = await createChatCompletion("divide 10 by 0", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "calculator" });
    expect(completion.content).toContain("10 ÷ 0");
    expect(completion.content).toContain("Division by zero is undefined.");
  });

  it("returns calculator guidance for malformed calculator prompts", async () => {
    const completion = await createChatCompletion("calculate 5 plus", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "calculator" });
    expect(completion.content).toContain("I can calculate addition, subtraction, multiplication, and division");
    expect(completion.content).toContain("27 * 13");
  });

  it("resolves Quito, Ecuador to the Ecuador timezone for date queries", async () => {
    const getDateTime = vi.fn(() => ({
      timezone: "America/Guayaquil",
      locale: "en-US",
      iso: "2026-03-13T10:00:00.000Z",
      date: "Friday, March 13, 2026",
      time: "5:00:00 AM GMT-5",
      dateTime: "Friday, March 13, 2026 at 5:00:00 AM GMT-5",
    }));

    const completion = await createChatCompletion("what time is it in ecuador quito?", {
      chatModel: null,
      getDateTime,
    });

    expect(getDateTime).toHaveBeenCalledWith({ timezone: "America/Guayaquil", locale: "en-US" });
    expect(completion.source).toEqual({ type: "tool", toolName: "current_date_time" });
    expect(completion.content).toContain("Current date and time for America/Guayaquil:");
  });

  it("resolves Mexico City to the Mexico City timezone for date queries", async () => {
    const getDateTime = vi.fn(() => ({
      timezone: "America/Mexico_City",
      locale: "en-US",
      iso: "2026-03-13T10:00:00.000Z",
      date: "Friday, March 13, 2026",
      time: "4:00:00 AM CST",
      dateTime: "Friday, March 13, 2026 at 4:00:00 AM CST",
    }));

    const completion = await createChatCompletion("what time is it in mexico city?", {
      chatModel: null,
      getDateTime,
    });

    expect(getDateTime).toHaveBeenCalledWith({ timezone: "America/Mexico_City", locale: "en-US" });
    expect(completion.source).toEqual({ type: "tool", toolName: "current_date_time" });
    expect(completion.content).toContain("Current date and time for America/Mexico_City:");
  });

  it("resolves Singapore for date queries", async () => {
    const getDateTime = vi.fn(() => ({
      timezone: "Asia/Singapore",
      locale: "en-US",
      iso: "2026-03-13T10:00:00.000Z",
      date: "Friday, March 13, 2026",
      time: "6:00:00 PM GMT+8",
      dateTime: "Friday, March 13, 2026 at 6:00:00 PM GMT+8",
    }));

    const completion = await createChatCompletion("what time is it in singapore?", {
      chatModel: null,
      getDateTime,
    });

    expect(getDateTime).toHaveBeenCalledWith({ timezone: "Asia/Singapore", locale: "en-US" });
    expect(completion.source).toEqual({ type: "tool", toolName: "current_date_time" });
    expect(completion.content).toContain("Current date and time for Asia/Singapore:");
  });

  it("does not silently fall back to the server timezone for unresolved location queries", async () => {
    const getDateTime = vi.fn();

    const completion = await createChatCompletion("what time is it in mars colony?", {
      chatModel: null,
      getDateTime,
    });

    expect(getDateTime).not.toHaveBeenCalled();
    expect(completion.source).toEqual({ type: "tool", toolName: "current_date_time" });
    expect(completion.content).toContain("I could not resolve \"mars colony\" to a timezone reliably");
    expect(completion.content).toContain("America/Guayaquil");
  });

  it("returns approved proof for credibility questions", async () => {
    const completion = await createChatCompletion("Why should we trust you?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "case_studies" });
    expect(completion.content).toContain("strongest approved proof points");
    expect(completion.content).toContain("Product Team Alignment Reset");
    expect(completion.content).toContain("I do not invent metrics or endorsements");
  });

  it("filters approved proof for strategy-related case-study requests", async () => {
    const completion = await createChatCompletion("Do you have proof for strategy work?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "case_studies" });
    expect(completion.content).toContain("Relevant proof for strategy work:");
    expect(completion.content).toContain("Roadmap Prioritization Reboot");
    expect(completion.content).not.toContain("Web Platform Delivery Recovery");
  });

  it("returns authored services for a services query", async () => {
    const completion = await createChatCompletion("What services do you offer?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "about_services" });
    expect(completion.content).toContain("Available services:");
    expect(completion.content).toContain("Training for Product and Delivery Teams");
    expect(completion.content).toContain("Strategic Advisory");
    expect(completion.content).toContain("Development Support");
    expect(completion.content).toContain("Proof: Product Team Alignment Reset");
  });

  it("returns service-specific approved proof in about/services answers", async () => {
    const completion = await createChatCompletion("Tell me about your strategy service.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "about_services" });
    expect(completion.content).toContain("Strategic Advisory");
    expect(completion.content).toContain("Approved case study: Roadmap Prioritization Reboot");
  });

  it("ranks training first for a training-focused business-fit request", async () => {
    const completion = await createChatCompletion("We need team training on product thinking and discovery.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "business_fit" });
    expect(completion.content).toContain("Best fits:");
    expect(completion.content).toContain("1. Training for Product and Delivery Teams");
    expect(completion.content).toContain("Proof: Product Team Alignment Reset");
  });

  it("ranks strategy first for a strategy-focused request", async () => {
    const completion = await createChatCompletion("Which service fits a company that needs strategic advice and prioritization help?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "business_fit" });
    expect(completion.content).toContain("1. Strategic Advisory");
    expect(completion.content).toContain("Proof: Roadmap Prioritization Reboot");
  });

  it("asks clarifying questions for underspecified business-fit requests", async () => {
    const completion = await createChatCompletion("What do you recommend?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "business_fit" });
    expect(completion.content).toContain("I can help narrow the fit");
    expect(completion.content).toContain("Helpful clarifying points:");
  });

  it("returns authored packages for a pricing query", async () => {
    const completion = await createChatCompletion("What are your pricing packages?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "pricing_packaging" });
    expect(completion.content).toContain("Available packages:");
    expect(completion.content).toContain("Training Foundation Sprint");
    expect(completion.content).toContain("Strategy Advisory Retainer");
  });

  it("compares two packages using authored package data", async () => {
    const completion = await createChatCompletion("Compare training and strategy packages.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "pricing_packaging" });
    expect(completion.content).toContain("Package comparison:");
    expect(completion.content).toContain("Training Foundation Sprint");
    expect(completion.content).toContain("Strategy Advisory Retainer");
    expect(completion.content).toContain("Proof: Product Team Alignment Reset");
  });

  it("recommends an authored package when the request has enough context", async () => {
    const completion = await createChatCompletion("Which package is best for a team that needs strategy help and roadmap support?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "pricing_packaging" });
    expect(completion.content).toContain("Recommended package: Strategy Advisory Retainer");
    expect(completion.content).toContain("Proof: Roadmap Prioritization Reboot");
    expect(completion.content).toContain("Quote note:");
  });

  it("labels discovery-dependent pricing clearly", async () => {
    const completion = await createChatCompletion("How much does development support cost?", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "pricing_packaging" });
    expect(completion.content).toContain("Pricing model: discovery required");
    expect(completion.content).toContain("Proof: Web Platform Delivery Recovery");
    expect(completion.content).toContain("A short discovery step is required before committing to an exact quote.");
  });

  it("asks for missing roi inputs before running a training estimate", async () => {
    const completion = await createChatCompletion("Estimate ROI for training for a team of 10.", {
      chatModel: null,
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "roi_estimator" });
    expect(completion.content).toContain("deterministic training ROI estimate");
    expect(completion.content).toContain("What hourly value or cost should I use per person in USD?");
  });

  it("returns a deterministic training roi estimate when all inputs are present", async () => {
    const completion = await createChatCompletion(
      "Estimate ROI for training for a team of 10 at $80/hour saving 2 hours per person per month for 6 months.",
      {
        chatModel: null,
      },
    );

    expect(completion.source).toEqual({ type: "tool", toolName: "roi_estimator" });
    expect(completion.content).toContain("Estimated training impact over 6 months: $9,600");
    expect(completion.content).toContain("directional estimate");
  });

  it("returns a deterministic development timeline estimate", async () => {
    const completion = await createChatCompletion(
      "Estimate development timeline for 24 work items at 6 hours per work item with 48 hours per week of capacity.",
      {
        chatModel: null,
      },
    );

    expect(completion.source).toEqual({ type: "tool", toolName: "roi_estimator" });
    expect(completion.content).toContain("Estimated development timeline: 3 weeks of delivery capacity.");
    expect(completion.content).toContain("planning aid rather than a schedule commitment");
  });

  it("returns a deterministic cost of delay estimate", async () => {
    const completion = await createChatCompletion(
      "What is the cost of delay if we lose $5000 per week and the launch is delayed 4 weeks?",
      {
        chatModel: null,
      },
    );

    expect(completion.source).toEqual({ type: "tool", toolName: "roi_estimator" });
    expect(completion.content).toContain("Estimated cost of delay: $20,000 over 4 delayed weeks.");
    expect(completion.content).toContain("only as reliable as the weekly impact assumption");
  });

  it("falls back cleanly when the provider request fails", async () => {
    const completion = await createChatCompletion("Tell me a joke about databases.", {
      chatModel: {
        async generateReply() {
          throw new Error("Provider timeout");
        },
      },
    });

    expect(completion.source).toEqual({ type: "fallback", reason: "provider_unavailable" });
    expect(completion.content).toContain("provider-backed assistant is temporarily unavailable");
    expect(completion.content).toContain("date/time, calculations, services, pricing, ROI, and case studies");
  });
});