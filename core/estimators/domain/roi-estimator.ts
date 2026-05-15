export type RoiEstimatorType =
  | "training_impact"
  | "strategy_value"
  | "development_timeline"
  | "cost_of_delay";

export type RoiEstimateResult = {
  estimatorType: RoiEstimatorType;
  inputs: Record<string, number>;
  resultValue: number;
  resultUnit: "currency" | "hours" | "days" | "weeks";
  precision: number;
  currencyCode?: "USD";
  summary: string;
  caveat: string;
};

function round(value: number, precision: number): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function estimateTrainingImpact(input: {
  teamSize: number;
  hourlyRate: number;
  hoursSavedPerPersonPerMonth: number;
  months: number;
}): RoiEstimateResult {
  const resultValue = round(
    input.teamSize * input.hourlyRate * input.hoursSavedPerPersonPerMonth * input.months,
    0,
  );

  return {
    estimatorType: "training_impact",
    inputs: input,
    resultValue,
    resultUnit: "currency",
    precision: 0,
    currencyCode: "USD",
    summary: `Estimated training impact over ${input.months} months: ${formatCurrency(resultValue)} in recovered team capacity value.`,
    caveat:
      "This is a directional estimate based on time-saved assumptions, not a guaranteed financial return.",
  };
}

export function estimateStrategyValue(input: {
  decisionsPerMonth: number;
  valuePerDecision: number;
  months: number;
}): RoiEstimateResult {
  const resultValue = round(input.decisionsPerMonth * input.valuePerDecision * input.months, 0);

  return {
    estimatorType: "strategy_value",
    inputs: input,
    resultValue,
    resultUnit: "currency",
    precision: 0,
    currencyCode: "USD",
    summary: `Estimated strategy engagement value over ${input.months} months: ${formatCurrency(resultValue)} in decision-support value.`,
    caveat:
      "This estimate assumes the stated value per improved decision is realistic and repeatable across the period.",
  };
}

export function estimateDevelopmentTimeline(input: {
  workItems: number;
  hoursPerWorkItem: number;
  teamCapacityHoursPerWeek: number;
}): RoiEstimateResult {
  const resultValue = round(
    (input.workItems * input.hoursPerWorkItem) / input.teamCapacityHoursPerWeek,
    1,
  );

  return {
    estimatorType: "development_timeline",
    inputs: input,
    resultValue,
    resultUnit: "weeks",
    precision: 1,
    summary: `Estimated development timeline: ${resultValue} weeks of delivery capacity.`,
    caveat:
      "This estimate excludes interruptions, rework, and unknown technical risk, so treat it as a planning aid rather than a schedule commitment.",
  };
}

export function estimateCostOfDelay(input: {
  revenueImpactPerWeek: number;
  weeksDelayed: number;
}): RoiEstimateResult {
  const resultValue = round(input.revenueImpactPerWeek * input.weeksDelayed, 0);

  return {
    estimatorType: "cost_of_delay",
    inputs: input,
    resultValue,
    resultUnit: "currency",
    precision: 0,
    currencyCode: "USD",
    summary: `Estimated cost of delay: ${formatCurrency(resultValue)} over ${input.weeksDelayed} delayed weeks.`,
    caveat:
      "This estimate is only as reliable as the weekly impact assumption and does not include second-order business effects.",
  };
}