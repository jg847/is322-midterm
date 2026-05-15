export type CalculatorOperation = "add" | "subtract" | "multiply" | "divide";

export type CalculatorInput = {
  leftOperand: number;
  rightOperand: number;
  operation: CalculatorOperation;
};

export type CalculatorSuccessResult = {
  ok: true;
  leftOperand: number;
  rightOperand: number;
  operation: CalculatorOperation;
  operatorSymbol: string;
  result: number;
};

export type CalculatorErrorResult = {
  ok: false;
  code: "division_by_zero";
  message: string;
};

export type CalculatorResult = CalculatorSuccessResult | CalculatorErrorResult;

const operatorSymbols: Record<CalculatorOperation, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export function calculate(input: CalculatorInput): CalculatorResult {
  const { leftOperand, rightOperand, operation } = input;

  if (operation === "divide" && rightOperand === 0) {
    return {
      ok: false,
      code: "division_by_zero",
      message: "Division by zero is undefined.",
    };
  }

  if (operation === "add") {
    return buildSuccessResult(input, leftOperand + rightOperand);
  }

  if (operation === "subtract") {
    return buildSuccessResult(input, leftOperand - rightOperand);
  }

  if (operation === "multiply") {
    return buildSuccessResult(input, leftOperand * rightOperand);
  }

  return buildSuccessResult(input, leftOperand / rightOperand);
}

function buildSuccessResult(input: CalculatorInput, result: number): CalculatorSuccessResult {
  return {
    ok: true,
    leftOperand: input.leftOperand,
    rightOperand: input.rightOperand,
    operation: input.operation,
    operatorSymbol: operatorSymbols[input.operation],
    result,
  };
}