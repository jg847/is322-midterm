export type MccToolAuthorization = "public-safe" | "authenticated-user" | "owner-admin";

export type MccToolRegistryEntry = {
  serverId: string;
  serverFile: string;
  npmScript: string;
  toolNames: string[];
  authorization: MccToolAuthorization;
  description: string;
};

export const mcpToolRegistry: MccToolRegistryEntry[] = [
  {
    serverId: "calculator",
    serverFile: "mcp/calculator-server.ts",
    npmScript: "mcp:calculator",
    toolNames: ["calculate_expression"],
    authorization: "public-safe",
    description: "Deterministic arithmetic with explicit numeric operands.",
  },
  {
    serverId: "case-studies",
    serverFile: "mcp/case-study-server.ts",
    npmScript: "mcp:case-studies",
    toolNames: ["list_case_studies", "get_case_study_proof"],
    authorization: "public-safe",
    description: "Approved case-study listing and proof retrieval.",
  },
  {
    serverId: "roi",
    serverFile: "mcp/roi-estimator-server.ts",
    npmScript: "mcp:roi",
    toolNames: ["estimate_roi"],
    authorization: "public-safe",
    description: "Deterministic ROI, timeline, strategy-value, and cost-of-delay estimation.",
  },
  {
    serverId: "date-time",
    serverFile: "mcp/current-date-time-server.ts",
    npmScript: "mcp:date-time",
    toolNames: ["current_date_time"],
    authorization: "public-safe",
    description: "Timezone-aware date and time lookup.",
  },
  {
    serverId: "location-extractor",
    serverFile: "mcp/location-extractor-server.ts",
    npmScript: "mcp:location-extractor",
    toolNames: ["extract_location_from_chat"],
    authorization: "public-safe",
    description: "Extracts a location or timezone reference from a chat message.",
  },
];

export function getMcpToolRegistryEntry(serverId: string): MccToolRegistryEntry | null {
  return mcpToolRegistry.find((entry) => entry.serverId === serverId) ?? null;
}