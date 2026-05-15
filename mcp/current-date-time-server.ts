import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { executeCurrentDateTimeTool } from "./current-date-time-tool";

const server = new Server(
  {
    name: "current-date-time-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "current_date_time",
      description: "Returns the current date and time for an optional locale and IANA timezone.",
      inputSchema: {
        type: "object",
        properties: {
          timezone: { type: "string" },
          locale: { type: "string" },
        },
        additionalProperties: false,
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "current_date_time") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const args = request.params.arguments ?? {};
  const result = executeCurrentDateTimeTool({
    timezone: typeof args.timezone === "string" ? args.timezone : undefined,
    locale: typeof args.locale === "string" ? args.locale : undefined,
  });

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(result),
      },
    ],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start current_date_time MCP server.", error);
  process.exit(1);
});