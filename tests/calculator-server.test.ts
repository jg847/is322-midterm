import { describe, expect, it } from "vitest";

import { handleCalculatorToolCall, listCalculatorTools } from "@/mcp/calculator-server";

describe("calculator MCP server contract", () => {
  it("lists the calculate_expression tool with the expected input schema", () => {
    const result = listCalculatorTools();

    expect(result.tools).toHaveLength(1);
    expect(result.tools[0]).toMatchObject({
      name: "calculate_expression",
      inputSchema: {
        type: "object",
        required: ["leftOperand", "rightOperand", "operation"],
        additionalProperties: false,
      },
    });
  });

  it("returns MCP-shaped text content for a valid calculator tool call", async () => {
    const result = await handleCalculatorToolCall({
      params: {
        name: "calculate_expression",
        arguments: {
          leftOperand: 8,
          rightOperand: 5,
          operation: "add",
        },
      },
    });

    expect(result).toEqual({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            ok: true,
            leftOperand: 8,
            rightOperand: 5,
            operation: "add",
            operatorSymbol: "+",
            result: 13,
          }),
        },
      ],
    });
  });

  it("rejects invalid calculator arguments", async () => {
    await expect(handleCalculatorToolCall({
      params: {
        name: "calculate_expression",
        arguments: {
          leftOperand: 8,
          operation: "add",
        },
      },
    })).rejects.toThrow("Invalid calculate_expression arguments.");
  });
});