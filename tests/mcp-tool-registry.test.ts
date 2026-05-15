import { describe, expect, it } from "vitest";

import { getMcpToolRegistryEntry, mcpToolRegistry } from "@/mcp/tool-registry";

describe("mcp tool registry", () => {
  it("lists every deterministic MCP server in one index", () => {
    expect(mcpToolRegistry.map((entry) => entry.serverId)).toEqual([
      "calculator",
      "case-studies",
      "roi",
      "date-time",
      "location-extractor",
    ]);
  });

  it("returns registry details for a known server", () => {
    expect(getMcpToolRegistryEntry("roi")).toEqual({
      serverId: "roi",
      serverFile: "mcp/roi-estimator-server.ts",
      npmScript: "mcp:roi",
      toolNames: ["estimate_roi"],
      authorization: "public-safe",
      description: "Deterministic ROI, timeline, strategy-value, and cost-of-delay estimation.",
    });
  });

  it("returns null for an unknown server id", () => {
    expect(getMcpToolRegistryEntry("admin")).toBeNull();
  });
});