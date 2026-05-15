export type VerificationEmailPayload = {
  email: string;
  code: string;
  expiresAt: string;
};

export interface VerificationEmailSender {
  sendVerificationCode(payload: VerificationEmailPayload): Promise<void>;
}