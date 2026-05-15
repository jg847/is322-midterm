import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { executeRoiEstimatorTool } from "./roi-estimator-tool";

type RoiEstimatorToolRequest = {
  params: {
    name: string;
    arguments?: Record<string, unknown>;
  };
};

function isEstimatorType(value: unknown): value is "training_impact" | "strategy_value" | "development_timeline" | "cost_of_delay" {
  return value === "training_impact" || value === "strategy_value" || value === "development_timeline" || value === "cost_of_delay";
}

function asOptionalNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

export function listRoiEstimatorTools() {
  return {
    tools: [
      {
        name: "estimate_roi",
        description: "Runs deterministic ROI, delivery timeline, strategy value, or cost-of-delay calculations using explicit numeric inputs.",
        inputSchema: {
          type: "object",
          properties: {
            estimatorType: {
              type: "string",
              enum: ["training_impact", "strategy_value", "development_timeline", "cost_of_delay"],
            },
            teamSize: { type: "number" },
            hourlyRate: { type: "number" },
            hoursSavedPerPersonPerMonth: { type: "number" },
            months: { type: "number" },
            decisionsPerMonth: { type: "number" },
            valuePerDecision: { type: "number" },
            workItems: { type: "number" },
            hoursPerWorkItem: { type: "number" },
            teamCapacityHoursPerWeek: { type: "number" },
            revenueImpactPerWeek: { type: "number" },
            weeksDelayed: { type: "number" },
          },
          required: ["estimatorType"],
          additionalProperties: false,
        },
      },
    ],
  };
}

export async function handleRoiEstimatorToolCall(request: RoiEstimatorToolRequest) {
  if (request.params.name !== "estimate_roi") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const args = request.params.arguments ?? {};
  if (!isEstimatorType(args.estimatorType)) {
    throw new Error("Invalid estimate_roi arguments.");
  }

  const result = executeRoiEstimatorTool({
    estimatorType: args.estimatorType,
    teamSize: asOptionalNumber(args.teamSize),
    hourlyRate: asOptionalNumber(args.hourlyRate),
    hoursSavedPerPersonPerMonth: asOptionalNumber(args.hoursSavedPerPersonPerMonth),
    months: asOptionalNumber(args.months),
    decisionsPerMonth: asOptionalNumber(args.decisionsPerMonth),
    valuePerDecision: asOptionalNumber(args.valuePerDecision),
    workItems: asOptionalNumber(args.workItems),
    hoursPerWorkItem: asOptionalNumber(args.hoursPerWorkItem),
    teamCapacityHoursPerWeek: asOptionalNumber(args.teamCapacityHoursPerWeek),
    revenueImpactPerWeek: asOptionalNumber(args.revenueImpactPerWeek),
    weeksDelayed: asOptionalNumber(args.weeksDelayed),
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
    name: "roi-estimator-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => listRoiEstimatorTools());
server.setRequestHandler(CallToolRequestSchema, async (request) => handleRoiEstimatorToolCall(request));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start ROI estimator MCP server.", error);
  process.exit(1);
});