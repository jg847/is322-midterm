import { calculate, type CalculatorInput } from "@/core/calculator/domain/calculator";

export type CalculatorToolArgs = CalculatorInput;

export function executeCalculatorTool(input: CalculatorToolArgs) {
  return calculate(input);
}