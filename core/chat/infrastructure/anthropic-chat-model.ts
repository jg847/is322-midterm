import Anthropic from "@anthropic-ai/sdk";

import type { ChatModel, ChatModelContext, ChatModelReply } from "@/core/chat/application/ports/chat-model";

const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
const anthropicModel = process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest";
const anthropicTimeoutMs = 30000;
const anthropicRetryCount = 1;
function buildAnthropicSystemPrompt(context?: ChatModelContext): string {
  return [
    "You are the chat-first assistant for a product and services workspace.",
    "Give useful, well-structured answers that can be moderately detailed when the request benefits from depth.",
    "Prefer a short opening sentence followed by simple markdown-style structure such as headings, bullet lists, numbered steps, and short callouts.",
    "Do not use tables.",
    "Do not pad the answer with generic filler.",
    "When offering ideas or recommendations, group them into a few clear categories and keep each point concrete.",
    "If the user asks about date, time, calculator results, MCP examples, pricing, services, case studies, ROI, lead qualification, or booking intake, those may be handled elsewhere, so avoid claiming hidden tool results you did not compute.",
    context?.username
      ? `The signed-in user's preferred name is ${context.username}. Address them by that name occasionally when it feels natural, especially near the start of a reply, but do not overuse it.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}

let anthropicClient: Anthropic | null = null;

function getAnthropicClient(): Anthropic | null {
  if (!anthropicApiKey) {
    return null;
  }

  anthropicClient ??= new Anthropic({ apiKey: anthropicApiKey });
  return anthropicClient;
}

function extractTextContent(response: Anthropic.Messages.Message): string {
  const textParts = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text.trim())
    .filter(Boolean);

  return textParts.join("\n\n");
}

class AnthropicChatModel implements ChatModel {
  async generateReply(message: string, context?: ChatModelContext): Promise<ChatModelReply> {
    const client = getAnthropicClient();

    if (!client) {
      throw new Error("Anthropic chat model is not configured.");
    }

    let lastError: unknown;

    for (let attempt = 0; attempt <= anthropicRetryCount; attempt += 1) {
      try {
        const response = await Promise.race([
          client.messages.create({
            model: anthropicModel,
            max_tokens: 900,
            system: buildAnthropicSystemPrompt(context),
            messages: [{ role: "user", content: message }],
          }),
          new Promise<never>((_, reject) => {
            setTimeout(() => {
              reject(new Error(`Anthropic request timed out after ${anthropicTimeoutMs}ms.`));
            }, anthropicTimeoutMs);
          }),
        ]);

        return {
          provider: "anthropic",
          model: anthropicModel,
          text: extractTextContent(response),
        };
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError instanceof Error ? lastError : new Error("Anthropic request failed.");
  }
}

export function createAnthropicChatModel(): ChatModel | null {
  return anthropicApiKey ? new AnthropicChatModel() : null;
}