export type ChatModelReply = {
  provider: "anthropic";
  model: string;
  text: string;
};

export type ChatModelContext = {
  username?: string | null;
};

export interface ChatModel {
  generateReply(message: string, context?: ChatModelContext): Promise<ChatModelReply>;
}