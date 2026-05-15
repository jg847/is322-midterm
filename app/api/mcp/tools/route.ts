import { NextResponse } from "next/server";

import { mcpToolRegistry } from "@/mcp/tool-registry";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    count: mcpToolRegistry.length,
    servers: mcpToolRegistry,
  });
}