import { describe, expect, it } from "vitest";

import { handleRoiEstimatorToolCall, listRoiEstimatorTools } from "@/mcp/roi-estimator-server";

describe("roi estimator MCP server contract", () => {
  it("lists the estimate_roi tool", () => {
    const result = listRoiEstimatorTools();

    expect(result.tools).toHaveLength(1);
    expect(result.tools[0]).toMatchObject({
      name: "estimate_roi",
      inputSchema: {
        type: "object",
        required: ["estimatorType"],
        additionalProperties: false,
      },
    });
  });

  it("returns MCP-shaped ROI content for a valid training estimate", async () => {
    const result = await handleRoiEstimatorToolCall({
      params: {
        name: "estimate_roi",
        arguments: {
          estimatorType: "training_impact",
          teamSize: 10,
          hourlyRate: 80,
          hoursSavedPerPersonPerMonth: 2,
          months: 6,
        },
      },
    });

    expect(JSON.parse(result.content[0].text)).toMatchObject({
      estimatorType: "training_impact",
      resultValue: 9600,
      resultUnit: "currency",
      summary: "Estimated training impact over 6 months: $9,600 in recovered team capacity value.",
    });
  });

  it("rejects invalid estimator arguments", async () => {
    await expect(handleRoiEstimatorToolCall({
      params: {
        name: "estimate_roi",
        arguments: {
          estimatorType: "training_impact",
          teamSize: 10,
        },
      },
    })).rejects.toThrow("Missing required numeric field: hourlyRate.");
  });
});