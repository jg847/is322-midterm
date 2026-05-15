import {
  estimateCostOfDelay,
  estimateDevelopmentTimeline,
  estimateStrategyValue,
  estimateTrainingImpact,
  type RoiEstimateResult,
  type RoiEstimatorType,
} from "@/core/estimators/domain/roi-estimator";

type ChatHistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

type TrainingFields = {
  teamSize: number | null;
  hourlyRate: number | null;
  hoursSavedPerPersonPerMonth: number | null;
  months: number | null;
};

type StrategyFields = {
  decisionsPerMonth: number | null;
  valuePerDecision: number | null;
  months: number | null;
};

type DevelopmentFields = {
  workItems: number | null;
  hoursPerWorkItem: number | null;
  teamCapacityHoursPerWeek: number | null;
};

type CostOfDelayFields = {
  revenueImpactPerWeek: number | null;
  weeksDelayed: number | null;
};

const estimatorQuestions: Record<RoiEstimatorType, Record<string, string>> = {
  training_impact: {
    teamSize: "How many people are affected by the training?",
    hourlyRate: "What hourly value or cost should I use per person in USD?",
    hoursSavedPerPersonPerMonth: "How many hours per person per month do you expect the training to save?",
    months: "Over how many months should I estimate the impact?",
  },
  strategy_value: {
    decisionsPerMonth: "How many meaningful product or strategy decisions per month should I model?",
    valuePerDecision: "What USD value should I use for each improved decision?",
    months: "Over how many months should I estimate the strategy value?",
  },
  development_timeline: {
    workItems: "How many work items or tasks are in scope?",
    hoursPerWorkItem: "About how many hours should I assume per work item?",
    teamCapacityHoursPerWeek: "How many team-capacity hours per week are actually available?",
  },
  cost_of_delay: {
    revenueImpactPerWeek: "What weekly revenue or value impact should I use in USD?",
    weeksDelayed: "How many weeks of delay are you estimating?",
  },
};

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function extractCurrencyAmount(text: string): number | null {
  const match = text.match(/\$\s*([\d,]+(?:\.\d+)?)/i);
  if (match?.[1]) {
    return Number(match[1].replace(/,/g, ""));
  }

  const usdMatch = text.match(/([\d,]+(?:\.\d+)?)\s*(?:usd|dollars?)/i);
  if (usdMatch?.[1]) {
    return Number(usdMatch[1].replace(/,/g, ""));
  }

  return null;
}

function extractNumberAfter(text: string, pattern: RegExp): number | null {
  const match = text.match(pattern);
  if (match?.[1]) {
    return Number(match[1].replace(/,/g, ""));
  }
  return null;
}

function detectEstimatorType(message: string, history: ChatHistoryMessage[]): RoiEstimatorType | null {
  const combined = [...history.map((entry) => entry.content), message].join(" ").toLowerCase();

  if (/cost of delay|weeks delayed|delayed weeks|opportunity cost/i.test(combined)) {
    return "cost_of_delay";
  }

  if (/timeline|capacity hours per week|work items|delivery capacity|estimate development/i.test(combined)) {
    return "development_timeline";
  }

  if (/strategy value|decision value|improved decision|strategy roi|roadmap roi/i.test(combined)) {
    return "strategy_value";
  }

  if (/roi|return on investment|training impact|hours saved|time saved/i.test(combined)) {
    return "training_impact";
  }

  return null;
}

function inferTrainingFields(history: ChatHistoryMessage[]): TrainingFields {
  return history.reduce<TrainingFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);
      return {
        teamSize:
          extractNumberAfter(text, /team of\s+([\d,]+)/i) ??
          extractNumberAfter(text, /([\d,]+)\s+(?:people|person|employees|team members)/i) ??
          fields.teamSize,
        hourlyRate: extractCurrencyAmount(text) ?? fields.hourlyRate,
        hoursSavedPerPersonPerMonth:
          extractNumberAfter(text, /([\d.]+)\s+hours?\s+(?:per person\s+)?per month/i) ?? fields.hoursSavedPerPersonPerMonth,
        months: extractNumberAfter(text, /([\d.]+)\s+months?/i) ?? fields.months,
      };
    },
    {
      teamSize: null,
      hourlyRate: null,
      hoursSavedPerPersonPerMonth: null,
      months: null,
    },
  );
}

function inferStrategyFields(history: ChatHistoryMessage[]): StrategyFields {
  return history.reduce<StrategyFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);
      return {
        decisionsPerMonth:
          extractNumberAfter(text, /([\d,]+)\s+(?:decisions?|prioritization calls?)\s+per month/i) ??
          fields.decisionsPerMonth,
        valuePerDecision:
          extractCurrencyAmount(text) ??
          extractNumberAfter(text, /value per decision\s+(?:is\s+)?([\d,]+)/i) ??
          fields.valuePerDecision,
        months: extractNumberAfter(text, /([\d.]+)\s+months?/i) ?? fields.months,
      };
    },
    {
      decisionsPerMonth: null,
      valuePerDecision: null,
      months: null,
    },
  );
}

function inferDevelopmentFields(history: ChatHistoryMessage[]): DevelopmentFields {
  return history.reduce<DevelopmentFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);
      return {
        workItems:
          extractNumberAfter(text, /([\d,]+)\s+(?:work items|tasks|tickets)/i) ??
          extractNumberAfter(text, /scope of\s+([\d,]+)/i) ??
          fields.workItems,
        hoursPerWorkItem:
          extractNumberAfter(text, /([\d.]+)\s+hours?\s+per\s+(?:work item|task|ticket)/i) ??
          fields.hoursPerWorkItem,
        teamCapacityHoursPerWeek:
          extractNumberAfter(text, /([\d.]+)\s+hours?\s+per week/i) ??
          extractNumberAfter(text, /capacity\s+(?:is\s+)?([\d.]+)/i) ??
          fields.teamCapacityHoursPerWeek,
      };
    },
    {
      workItems: null,
      hoursPerWorkItem: null,
      teamCapacityHoursPerWeek: null,
    },
  );
}

function inferCostOfDelayFields(history: ChatHistoryMessage[]): CostOfDelayFields {
  return history.reduce<CostOfDelayFields>(
    (fields, message) => {
      if (message.role !== "user") {
        return fields;
      }

      const text = normalizeText(message.content);
      return {
        revenueImpactPerWeek:
          extractCurrencyAmount(text) ??
          extractNumberAfter(text, /([\d,]+)\s+per week/i) ??
          fields.revenueImpactPerWeek,
        weeksDelayed:
          extractNumberAfter(text, /([\d.]+)\s+weeks?\s+(?:delayed|of delay)/i) ??
          extractNumberAfter(text, /delayed\s+([\d.]+)\s+weeks?/i) ??
          fields.weeksDelayed,
      };
    },
    {
      revenueImpactPerWeek: null,
      weeksDelayed: null,
    },
  );
}

function buildEstimateResponse(result: RoiEstimateResult): string {
  const resultValue = result.resultUnit === "currency"
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: result.currencyCode ?? "USD", maximumFractionDigits: result.precision }).format(result.resultValue)
    : `${result.resultValue} ${result.resultUnit}`;

  return [
    result.summary,
    `Result: ${resultValue}`,
    `Estimate type: ${result.estimatorType.replace(/_/g, " ")}`,
    `Caveat: ${result.caveat}`,
  ].join("\n");
}

export async function composeRoiEstimatorResponse(
  message: string,
  history: ChatHistoryMessage[],
): Promise<string | null> {
  const estimatorType = detectEstimatorType(message, history);
  if (!estimatorType) {
    return null;
  }

  if (estimatorType === "training_impact") {
    const fields = inferTrainingFields(history);
    const missing = (Object.entries(fields).find(([, value]) => value === null)?.[0] as keyof TrainingFields | undefined);

    if (missing) {
      return [
        "I can run a deterministic training ROI estimate, but I need the remaining numeric inputs first.",
        "",
        estimatorQuestions.training_impact[missing],
      ].join("\n");
    }

    return buildEstimateResponse(
      estimateTrainingImpact({
        teamSize: fields.teamSize!,
        hourlyRate: fields.hourlyRate!,
        hoursSavedPerPersonPerMonth: fields.hoursSavedPerPersonPerMonth!,
        months: fields.months!,
      }),
    );
  }

  if (estimatorType === "strategy_value") {
    const fields = inferStrategyFields(history);
    const missing = (Object.entries(fields).find(([, value]) => value === null)?.[0] as keyof StrategyFields | undefined);

    if (missing) {
      return [
        "I can estimate strategy engagement value, but I need one more numeric assumption first.",
        "",
        estimatorQuestions.strategy_value[missing],
      ].join("\n");
    }

    return buildEstimateResponse(
      estimateStrategyValue({
        decisionsPerMonth: fields.decisionsPerMonth!,
        valuePerDecision: fields.valuePerDecision!,
        months: fields.months!,
      }),
    );
  }

  if (estimatorType === "development_timeline") {
    const fields = inferDevelopmentFields(history);
    const missing = (Object.entries(fields).find(([, value]) => value === null)?.[0] as keyof DevelopmentFields | undefined);

    if (missing) {
      return [
        "I can estimate delivery timeline deterministically, but I need the remaining workload numbers first.",
        "",
        estimatorQuestions.development_timeline[missing],
      ].join("\n");
    }

    return buildEstimateResponse(
      estimateDevelopmentTimeline({
        workItems: fields.workItems!,
        hoursPerWorkItem: fields.hoursPerWorkItem!,
        teamCapacityHoursPerWeek: fields.teamCapacityHoursPerWeek!,
      }),
    );
  }

  const fields = inferCostOfDelayFields(history);
  const missing = (Object.entries(fields).find(([, value]) => value === null)?.[0] as keyof CostOfDelayFields | undefined);

  if (missing) {
    return [
      "I can estimate cost of delay, but I need the missing financial assumption first.",
      "",
      estimatorQuestions.cost_of_delay[missing],
    ].join("\n");
  }

  return buildEstimateResponse(
    estimateCostOfDelay({
      revenueImpactPerWeek: fields.revenueImpactPerWeek!,
      weeksDelayed: fields.weeksDelayed!,
    }),
  );
}