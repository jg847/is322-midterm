import { getCurrentDateTime, type CurrentDateTimeInput } from "../lib/current-date-time";

export type CurrentDateTimeToolArgs = CurrentDateTimeInput;

export function executeCurrentDateTimeTool(input: CurrentDateTimeToolArgs = {}) {
  return getCurrentDateTime(input);
}