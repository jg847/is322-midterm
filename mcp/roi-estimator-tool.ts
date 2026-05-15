import {
  estimateCostOfDelay,
  estimateDevelopmentTimeline,
  estimateStrategyValue,
  estimateTrainingImpact,
  type RoiEstimateResult,
  type RoiEstimatorType,
} from "@/core/estimators/domain/roi-estimator";

export type RoiEstimatorToolArgs = {
  estimatorType: RoiEstimatorType;
  teamSize?: number;
  hourlyRate?: number;
  hoursSavedPerPersonPerMonth?: number;
  months?: number;
  decisionsPerMonth?: number;
  valuePerDecision?: number;
  workItems?: number;
  hoursPerWorkItem?: number;
  teamCapacityHoursPerWeek?: number;
  revenueImpactPerWeek?: number;
  weeksDelayed?: number;
};

function requireNumber(value: number | undefined, fieldName: string): number {
  if (typeof value !== "number") {
    throw new Error(`Missing required numeric field: ${fieldName}.`);
  }

  return value;
}

export function executeRoiEstimatorTool(input: RoiEstimatorToolArgs): RoiEstimateResult {
  if (input.estimatorType === "training_impact") {
    return estimateTrainingImpact({
      teamSize: requireNumber(input.teamSize, "teamSize"),
      hourlyRate: requireNumber(input.hourlyRate, "hourlyRate"),
      hoursSavedPerPersonPerMonth: requireNumber(input.hoursSavedPerPersonPerMonth, "hoursSavedPerPersonPerMonth"),
      months: requireNumber(input.months, "months"),
    });
  }

  if (input.estimatorType === "strategy_value") {
    return estimateStrategyValue({
      decisionsPerMonth: requireNumber(input.decisionsPerMonth, "decisionsPerMonth"),
      valuePerDecision: requireNumber(input.valuePerDecision, "valuePerDecision"),
      months: requireNumber(input.months, "months"),
    });
  }

  if (input.estimatorType === "development_timeline") {
    return estimateDevelopmentTimeline({
      workItems: requireNumber(input.workItems, "workItems"),
      hoursPerWorkItem: requireNumber(input.hoursPerWorkItem, "hoursPerWorkItem"),
      teamCapacityHoursPerWeek: requireNumber(input.teamCapacityHoursPerWeek, "teamCapacityHoursPerWeek"),
    });
  }

  return estimateCostOfDelay({
    revenueImpactPerWeek: requireNumber(input.revenueImpactPerWeek, "revenueImpactPerWeek"),
    weeksDelayed: requireNumber(input.weeksDelayed, "weeksDelayed"),
  });
}