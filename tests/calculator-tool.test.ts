import { describe, expect, it } from "vitest";

import { executeCalculatorTool } from "@/mcp/calculator-tool";

describe("calculator tool", () => {
  it("returns a structured multiplication result", () => {
    const result = executeCalculatorTool({
      leftOperand: 27,
      rightOperand: 13,
      operation: "multiply",
    });

    expect(result).toEqual({
      ok: true,
      leftOperand: 27,
      rightOperand: 13,
      operation: "multiply",
      operatorSymbol: "×",
      result: 351,
    });
  });

  it("returns a structured division-by-zero error", () => {
    const result = executeCalculatorTool({
      leftOperand: 10,
      rightOperand: 0,
      operation: "divide",
    });

    expect(result).toEqual({
      ok: false,
      code: "division_by_zero",
      message: "Division by zero is undefined.",
    });
  });
});