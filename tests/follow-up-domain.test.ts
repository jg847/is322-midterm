import { describe, expect, it } from "vitest";

import { createFollowUpRecord, transitionFollowUpState } from "@/core/follow-up/domain/follow-up";

describe("follow-up domain", () => {
  it("creates records in submitted state by default", () => {
    const record = createFollowUpRecord({
      leadId: "lead-1",
      intakeId: "intake-1",
    });

    expect(record.leadId).toBe("lead-1");
    expect(record.intakeId).toBe("intake-1");
    expect(record.state).toBe("submitted");
    expect(record.ownerActionRequired).toBe(true);
  });

  it("allows the canonical forward transition flow", () => {
    const submitted = createFollowUpRecord({ intakeId: "intake-1" });
    const validated = transitionFollowUpState(submitted, "validated");
    const ownerNotified = transitionFollowUpState(validated, "owner_notified");
    const awaitingResponse = transitionFollowUpState(ownerNotified, "awaiting_response");
    const closed = transitionFollowUpState(awaitingResponse, "closed");

    expect(closed.state).toBe("closed");
    expect(closed.ownerActionRequired).toBe(false);
  });

  it("rejects backward transitions", () => {
    const submitted = createFollowUpRecord({ intakeId: "intake-1" });
    const validated = transitionFollowUpState(submitted, "validated");

    expect(() => transitionFollowUpState(validated, "submitted")).toThrow(
      "Invalid follow-up transition from validated to submitted.",
    );
  });
});