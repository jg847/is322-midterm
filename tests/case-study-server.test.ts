import { describe, expect, it } from "vitest";

import { handleCaseStudyToolCall, listCaseStudyTools } from "@/mcp/case-study-server";

describe("case-study MCP server contract", () => {
  it("lists both case-study tools", () => {
    const result = listCaseStudyTools();

    expect(result.tools).toHaveLength(2);
    expect(result.tools.map((tool) => tool.name)).toEqual(["list_case_studies", "get_case_study_proof"]);
  });

  it("returns filtered case-study summaries for list_case_studies", async () => {
    const result = await handleCaseStudyToolCall({
      params: {
        name: "list_case_studies",
        arguments: {
          service: "strategy",
        },
      },
    });

    expect(result.content[0]).toEqual({
      type: "text",
      text: JSON.stringify({
        count: 1,
        caseStudies: [
          {
            slug: "roadmap-prioritization-reboot",
            title: "Roadmap Prioritization Reboot",
            clientType: "Anonymized growth-stage product leadership team",
            outcome: "The team moved from reactive roadmap churn toward clearer prioritization decisions and a stronger strategy-to-execution bridge.",
            relatedServices: ["strategy"],
          },
        ],
      }),
    });
  });

  it("returns approved proof details for get_case_study_proof", async () => {
    const result = await handleCaseStudyToolCall({
      params: {
        name: "get_case_study_proof",
        arguments: {
          slug: "product-team-alignment-reset",
        },
      },
    });

    expect(JSON.parse(result.content[0].text)).toMatchObject({
      count: 1,
      caseStudies: [
        {
          slug: "product-team-alignment-reset",
          title: "Product Team Alignment Reset",
          relatedServices: ["training"],
          evidence: [
            "The engagement centered on team capability-building rather than one executive advisory memo.",
            "Follow-up coaching reinforced the workshop material with practical decision examples from the team's own backlog.",
          ],
        },
      ],
    });
  });

  it("rejects invalid arguments for list_case_studies", async () => {
    await expect(handleCaseStudyToolCall({
      params: {
        name: "list_case_studies",
        arguments: {
          service: "sales",
        },
      },
    })).rejects.toThrow("Invalid list_case_studies arguments.");
  });
});