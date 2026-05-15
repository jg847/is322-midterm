import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

import { executeCalculatorTool } from "./calculator-tool";

type CalculatorToolRequest = {
  params: {
    name: string;
    arguments?: Record<string, unknown>;
  };
};

export function listCalculatorTools() {
  return {
    tools: [
      {
        name: "calculate_expression",
        description: "Runs deterministic addition, subtraction, multiplication, or division using explicit numeric operands.",
        inputSchema: {
          type: "object",
          properties: {
            leftOperand: { type: "number" },
            rightOperand: { type: "number" },
            operation: {
              type: "string",
              enum: ["add", "subtract", "multiply", "divide"],
            },
          },
          required: ["leftOperand", "rightOperand", "operation"],
          additionalProperties: false,
        },
      },
    ],
  };
}

export async function handleCalculatorToolCall(request: CalculatorToolRequest) {
  if (request.params.name !== "calculate_expression") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const args = request.params.arguments ?? {};

  if (
    typeof args.leftOperand !== "number"
    || typeof args.rightOperand !== "number"
    || (args.operation !== "add" && args.operation !== "subtract" && args.operation !== "multiply" && args.operation !== "divide")
  ) {
    throw new Error("Invalid calculate_expression arguments.");
  }

  const result = executeCalculatorTool({
    leftOperand: args.leftOperand,
    rightOperand: args.rightOperand,
    operation: args.operation,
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
    name: "calculator-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => listCalculatorTools());

server.setRequestHandler(CallToolRequestSchema, async (request) => handleCalculatorToolCall(request));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start calculate_expression MCP server.", error);
  process.exit(1);
});