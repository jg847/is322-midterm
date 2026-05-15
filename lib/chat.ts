import { createChatCompletion } from "@/core/chat/application/use-cases/create-chat-completion";
import { createAnthropicChatModel } from "@/core/chat/infrastructure/anthropic-chat-model";

export { createChatCompletion };

export async function createChatReply(message: string): Promise<string> {
  const completion = await createChatCompletion(message, {
    chatModel: createAnthropicChatModel(),
  });

  return completion.content;
}