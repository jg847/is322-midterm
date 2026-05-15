import { describe, expect, it } from "vitest";

import { getTrustDisclosureLines } from "@/core/trust/domain/trust-disclosure";

describe("trust disclosure", () => {
  it("returns anonymous disclosure lines without promising saved history", () => {
    const lines = getTrustDisclosureLines(false);

    expect(lines[0]).toContain("Anonymous chat works immediately");
    expect(lines[2]).toContain("ANTHROPIC_API_KEY");
    expect(lines[3]).toContain("Signed-in users can export or delete their saved account data");
  });

  it("returns signed-in disclosure lines for stored history", () => {
    const lines = getTrustDisclosureLines(true);

    expect(lines[0]).toContain("Signed-in chat history is stored on this deployment");
    expect(lines[1]).toContain("Lead qualifications and booking requests are stored");
  });
});