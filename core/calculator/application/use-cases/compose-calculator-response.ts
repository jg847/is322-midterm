import { calculate, type CalculatorInput, type CalculatorOperation } from "@/core/calculator/domain/calculator";

const numberPattern = "[-+]?[$]?[\\d,]+(?:\\.\\d+)?";
const expressionPattern = new RegExp(
  `^\\s*(${numberPattern})\\s*([+\\-*/xX×÷])\\s*(${numberPattern})\\s*[?.!]?\\s*$`,
  "i",
);

type ParsedCalculation = {
  leftOperand: number;
  rightOperand: number;
  operation: CalculatorOperation;
};

function parseNumber(value: string): number | null {
  const normalized = value.replace(/[$,\s]/g, "");

  if (!/^[-+]?\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }

  return Number(normalized);
}

function parseSymbolExpression(message: string): ParsedCalculation | null {
  const match = message.match(expressionPattern);
  if (!match) {
    return null;
  }

  const leftOperand = parseNumber(match[1]);
  const rightOperand = parseNumber(match[3]);
  if (leftOperand === null || rightOperand === null) {
    return null;
  }

  const operator = match[2];
  return {
    leftOperand,
    rightOperand,
    operation:
      operator === "+"
        ? "add"
        : operator === "-"
          ? "subtract"
          : operator === "/" || operator === "÷"
            ? "divide"
            : "multiply",
  };
}

function parseNaturalLanguageExpression(message: string): ParsedCalculation | null {
  const normalized = message.trim().replace(/\s+/g, " ");
  const patterns: Array<{ pattern: RegExp; map: (match: RegExpMatchArray) => ParsedCalculation | null }> = [
    {
      pattern: new RegExp(`^(?:what(?:'s| is)?\\s+)?(${numberPattern})\\s+(plus|minus|times|multiplied by|divided by|over)\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[1], match[3], keywordToOperation(match[2])),
    },
    {
      pattern: new RegExp(`^add\\s+(${numberPattern})\\s+(?:and|to)\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[1], match[2], "add"),
    },
    {
      pattern: new RegExp(`^subtract\\s+(${numberPattern})\\s+from\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[2], match[1], "subtract"),
    },
    {
      pattern: new RegExp(`^multiply\\s+(${numberPattern})\\s+by\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[1], match[2], "multiply"),
    },
    {
      pattern: new RegExp(`^divide\\s+(${numberPattern})\\s+by\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[1], match[2], "divide"),
    },
    {
      pattern: new RegExp(`^(sum|total|product|quotient)\\s+of\\s+(${numberPattern})\\s+and\\s+(${numberPattern})[?.!]?$`, "i"),
      map: (match) => buildCalculation(match[2], match[3], collectiveKeywordToOperation(match[1])),
    },
  ];

  for (const candidate of patterns) {
    const match = normalized.match(candidate.pattern);
    if (match) {
      return candidate.map(match);
    }
  }

  return null;
}

function keywordToOperation(value: string): CalculatorOperation {
  const normalized = value.toLowerCase();
  if (normalized === "plus") {
    return "add";
  }

  if (normalized === "minus") {
    return "subtract";
  }

  if (normalized === "divided by" || normalized === "over") {
    return "divide";
  }

  return "multiply";
}

function collectiveKeywordToOperation(value: string): CalculatorOperation {
  const normalized = value.toLowerCase();
  if (normalized === "sum" || normalized === "total") {
    return "add";
  }

  if (normalized === "quotient") {
    return "divide";
  }

  return "multiply";
}

function buildCalculation(
  leftValue: string,
  rightValue: string,
  operation: CalculatorOperation,
): ParsedCalculation | null {
  const leftOperand = parseNumber(leftValue);
  const rightOperand = parseNumber(rightValue);

  if (leftOperand === null || rightOperand === null) {
    return null;
  }

  return {
    leftOperand,
    rightOperand,
    operation,
  };
}

function countNumbers(message: string): number {
  return message.match(new RegExp(numberPattern, "g"))?.length ?? 0;
}

export function looksLikeCalculatorQuery(message: string): boolean {
  const normalized = message.trim();

  if (expressionPattern.test(normalized)) {
    return true;
  }

  if (parseNaturalLanguageExpression(normalized)) {
    return true;
  }

  if (/\b(calculate|compute)\b/i.test(normalized) && countNumbers(normalized) >= 1) {
    return true;
  }

  if (/\b(add|subtract|multiply|divide|sum|total|quotient)\b/i.test(normalized) && countNumbers(normalized) >= 2) {
    return true;
  }

  return false;
}

function parseCalculation(message: string): ParsedCalculation | null {
  return parseSymbolExpression(message) ?? parseNaturalLanguageExpression(message);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 }).format(value);
}

function formatExpression(input: CalculatorInput): string {
  const preview = calculate(input);

  if (!preview.ok) {
    return `${formatNumber(input.leftOperand)} ÷ ${formatNumber(input.rightOperand)}`;
  }

  return `${formatNumber(preview.leftOperand)} ${preview.operatorSymbol} ${formatNumber(preview.rightOperand)}`;
}

export function composeCalculatorResponse(message: string): string | null {
  if (!looksLikeCalculatorQuery(message)) {
    return null;
  }

  const parsed = parseCalculation(message);
  if (!parsed) {
    return [
      "I can calculate addition, subtraction, multiplication, and division when you provide two numbers.",
      "Try something like `27 * 13`, `what is 27 times 13`, or `divide 42 by 6`.",
    ].join("\n");
  }

  const result = calculate(parsed);
  if (!result.ok) {
    return [formatExpression(parsed), result.message].join("\n");
  }

  return `${formatExpression(parsed)} = ${formatNumber(result.result)}`;
}