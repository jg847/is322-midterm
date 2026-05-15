import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { executeGetCaseStudyProofTool, executeListCaseStudiesTool } from "./case-study-tool";

type CaseStudyToolRequest = {
  params: {
    name: string;
    arguments?: Record<string, unknown>;
  };
};

function isServiceCategory(value: unknown): value is "training" | "strategy" | "development" {
  return value === "training" || value === "strategy" || value === "development";
}

export function listCaseStudyTools() {
  return {
    tools: [
      {
        name: "list_case_studies",
        description: "Lists approved case studies, optionally filtered by service or topic.",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              enum: ["training", "strategy", "development"],
            },
            topic: { type: "string" },
          },
          additionalProperties: false,
        },
      },
      {
        name: "get_case_study_proof",
        description: "Returns approved proof details for a case study by slug, title, service, or topic.",
        inputSchema: {
          type: "object",
          properties: {
            slug: { type: "string" },
            title: { type: "string" },
            service: {
              type: "string",
              enum: ["training", "strategy", "development"],
            },
            topic: { type: "string" },
          },
          additionalProperties: false,
        },
      },
    ],
  };
}

export async function handleCaseStudyToolCall(request: CaseStudyToolRequest) {
  const args = request.params.arguments ?? {};

  if (request.params.name === "list_case_studies") {
    if ((args.service !== undefined && !isServiceCategory(args.service)) || (args.topic !== undefined && typeof args.topic !== "string")) {
      throw new Error("Invalid list_case_studies arguments.");
    }

    const result = executeListCaseStudiesTool({
      service: isServiceCategory(args.service) ? args.service : undefined,
      topic: typeof args.topic === "string" ? args.topic : undefined,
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

  if (request.params.name === "get_case_study_proof") {
    if (
      (args.slug !== undefined && typeof args.slug !== "string")
      || (args.title !== undefined && typeof args.title !== "string")
      || (args.service !== undefined && !isServiceCategory(args.service))
      || (args.topic !== undefined && typeof args.topic !== "string")
    ) {
      throw new Error("Invalid get_case_study_proof arguments.");
    }

    const result = executeGetCaseStudyProofTool({
      slug: typeof args.slug === "string" ? args.slug : undefined,
      title: typeof args.title === "string" ? args.title : undefined,
      service: isServiceCategory(args.service) ? args.service : undefined,
      topic: typeof args.topic === "string" ? args.topic : undefined,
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

  throw new Error(`Unknown tool: ${request.params.name}`);
}

const server = new Server(
  {
    name: "case-study-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => listCaseStudyTools());
server.setRequestHandler(CallToolRequestSchema, async (request) => handleCaseStudyToolCall(request));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start case-study MCP server.", error);
  process.exit(1);
});