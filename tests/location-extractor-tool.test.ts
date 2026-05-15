import { describe, expect, it } from "vitest";

import { executeLocationExtractorTool } from "@/mcp/location-extractor-tool";

describe("location extractor MCP tool", () => {
  it("extracts an alias-matched location and timezone from a chat message", () => {
    expect(executeLocationExtractorTool({ message: "what time is it in quito ecuador?" })).toEqual({
      rawLocation: "quito ecuador",
      normalizedLocation: "Quito, Ecuador",
      timezone: "America/Guayaquil",
      matchType: "alias",
    });
  });

  it("returns an explicit IANA timezone when the user supplies one", () => {
    expect(executeLocationExtractorTool({ message: "what time is it in America/New_York?" })).toEqual({
      rawLocation: "America/New_York",
      normalizedLocation: "America/New_York",
      timezone: "America/New_York",
      matchType: "iana",
    });
  });

  it("extracts a broader city alias such as Mexico City", () => {
    expect(executeLocationExtractorTool({ message: "what time is it in mexico city?" })).toEqual({
      rawLocation: "mexico city",
      normalizedLocation: "Mexico City, Mexico",
      timezone: "America/Mexico_City",
      matchType: "alias",
    });
  });

  it("extracts a single-timezone country such as Singapore", () => {
    expect(executeLocationExtractorTool({ message: "what time is it in singapore?" })).toEqual({
      rawLocation: "singapore",
      normalizedLocation: "Singapore",
      timezone: "Asia/Singapore",
      matchType: "alias",
    });
  });

  it("reports an unknown location when it cannot map the phrase", () => {
    expect(executeLocationExtractorTool({ message: "what time is it in mars colony?" })).toEqual({
      rawLocation: "mars colony",
      normalizedLocation: "Mars Colony",
      timezone: null,
      matchType: "unknown",
    });
  });
});