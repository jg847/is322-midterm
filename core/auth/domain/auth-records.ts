export type AuthUser = {
  userId: string;
  email: string;
  username?: string;
  role: "user" | "owner_admin";
  status: "active";
  createdAt: string;
  updatedAt: string;
};

export type AuthSessionRecord = {
  sessionId: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
};

export type VerificationChallengeRecord = {
  challengeId: string;
  email: string;
  codeHash: string;
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
};