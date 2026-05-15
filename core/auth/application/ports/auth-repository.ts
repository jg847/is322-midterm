import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";

export interface AuthRepository {
  getUserById(userId: string): Promise<AuthUser | null>;
  getUserByEmail(email: string): Promise<AuthUser | null>;
  listUsers(): Promise<AuthUser[]>;
  saveUser(user: AuthUser): Promise<void>;
  deleteUser(userId: string): Promise<void>;
  getSessionById(sessionId: string): Promise<AuthSessionRecord | null>;
  saveSession(session: AuthSessionRecord): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  deleteSessionsByUserId(userId: string): Promise<void>;
  getVerificationChallengeByEmail(email: string): Promise<VerificationChallengeRecord | null>;
  saveVerificationChallenge(challenge: VerificationChallengeRecord): Promise<void>;
  deleteVerificationChallengeByEmail(email: string): Promise<void>;
}