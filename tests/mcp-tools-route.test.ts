import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/mcp/tools/route";

describe("mcp tools api route", () => {
  it("returns the MCP tool registry inventory", async () => {
    const response = await GET();
    const payload = await response.json();

    expect(payload.count).toBe(5);
    expect(payload.servers.map((entry: { serverId: string }) => entry.serverId)).toEqual([
      "calculator",
      "case-studies",
      "roi",
      "date-time",
      "location-extractor",
    ]);
  });
});