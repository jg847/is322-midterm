import { extractLocationFromChat } from "../lib/location-extraction";

export type LocationExtractorToolArgs = {
  message: string;
};

export function executeLocationExtractorTool(input: LocationExtractorToolArgs) {
  return extractLocationFromChat(input.message);
}