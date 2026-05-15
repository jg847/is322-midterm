import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { executeLocationExtractorTool } from "./location-extractor-tool";

type LocationExtractorToolRequest = {
  params: {
    name: string;
    arguments?: Record<string, unknown>;
  };
};

export function listLocationExtractorTools() {
  return {
    tools: [
      {
        name: "extract_location_from_chat",
        description: "Extracts a location or timezone from a free-form chat message and returns any resolved IANA timezone.",
        inputSchema: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
          required: ["message"],
          additionalProperties: false,
        },
      },
    ],
  };
}

export async function handleLocationExtractorToolCall(request: LocationExtractorToolRequest) {
  if (request.params.name !== "extract_location_from_chat") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const args = request.params.arguments ?? {};

  if (typeof args.message !== "string" || args.message.trim() === "") {
    throw new Error("Invalid extract_location_from_chat arguments.");
  }

  const result = executeLocationExtractorTool({
    message: args.message,
  });

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(result),
      },
    ],
  };
}

const server = new Server(
  {
    name: "location-extractor-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => listLocationExtractorTools());

server.setRequestHandler(CallToolRequestSchema, async (request) => handleLocationExtractorToolCall(request));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start extract_location_from_chat MCP server.", error);
  process.exit(1);
});