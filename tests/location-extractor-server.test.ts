import { describe, expect, it } from "vitest";

import { handleLocationExtractorToolCall, listLocationExtractorTools } from "@/mcp/location-extractor-server";

describe("location extractor MCP server contract", () => {
  it("lists the extract_location_from_chat tool with the expected input schema", () => {
    const result = listLocationExtractorTools();

    expect(result.tools).toHaveLength(1);
    expect(result.tools[0]).toMatchObject({
      name: "extract_location_from_chat",
      inputSchema: {
        type: "object",
        required: ["message"],
        additionalProperties: false,
      },
    });
  });

  it("returns MCP-shaped text content for a valid location extraction call", async () => {
    const result = await handleLocationExtractorToolCall({
      params: {
        name: "extract_location_from_chat",
        arguments: {
          message: "what time is it in quito ecuador?",
        },
      },
    });

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            rawLocation: "quito ecuador",
            normalizedLocation: "Quito, Ecuador",
            timezone: "America/Guayaquil",
            matchType: "alias",
          }),
        },
      ],
    });
  });

  it("rejects invalid location extraction arguments", async () => {
    await expect(handleLocationExtractorToolCall({
      params: {
        name: "extract_location_from_chat",
        arguments: {},
      },
    })).rejects.toThrow("Invalid extract_location_from_chat arguments.");
  });
});