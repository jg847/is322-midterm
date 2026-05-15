import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { resolveStoredUsername } from "@/core/auth/domain/auth-username";
import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";

type PersistedAuthStore = {
  users: AuthUser[];
  sessions: AuthSessionRecord[];
  verificationChallenges: VerificationChallengeRecord[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "auth.json");

function createEmptyStore(): PersistedAuthStore {
  return {
    users: [],
    sessions: [],
    verificationChallenges: [],
  };
}

function hydrateUser(user: AuthUser): AuthUser {
  return {
    ...user,
    username: resolveStoredUsername(user.username, user.email),
  };
}

class FileAuthRepository implements AuthRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  async getUserById(userId: string): Promise<AuthUser | null> {
    const store = await this.readStore();
    const user = store.users.find((currentUser) => currentUser.userId === userId) ?? null;
    return user ? hydrateUser(user) : null;
  }

  async getUserByEmail(email: string): Promise<AuthUser | null> {
    const store = await this.readStore();
    const user = store.users.find((currentUser) => currentUser.email === email) ?? null;
    return user ? hydrateUser(user) : null;
  }

  async listUsers(): Promise<AuthUser[]> {
    const store = await this.readStore();
    return store.users.map(hydrateUser);
  }

  async saveUser(user: AuthUser): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const users = store.users.filter((current) => current.userId !== user.userId);
      users.push(hydrateUser(user));
      await this.writeStore({ ...store, users });
    });

    return this.writeQueue;
  }

  async deleteUser(userId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const users = store.users.filter((user) => user.userId !== userId);
      await this.writeStore({ ...store, users });
    });

    return this.writeQueue;
  }

  async getSessionById(sessionId: string): Promise<AuthSessionRecord | null> {
    const store = await this.readStore();
    return store.sessions.find((session) => session.sessionId === sessionId) ?? null;
  }

  async saveSession(session: AuthSessionRecord): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const sessions = store.sessions.filter((current) => current.sessionId !== session.sessionId);
      sessions.push(session);
      await this.writeStore({ ...store, sessions });
    });

    return this.writeQueue;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const sessions = store.sessions.filter((session) => session.sessionId !== sessionId);
      await this.writeStore({ ...store, sessions });
    });

    return this.writeQueue;
  }

  async deleteSessionsByUserId(userId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const sessions = store.sessions.filter((session) => session.userId !== userId);
      await this.writeStore({ ...store, sessions });
    });

    return this.writeQueue;
  }

  async getVerificationChallengeByEmail(email: string): Promise<VerificationChallengeRecord | null> {
    const store = await this.readStore();
    return store.verificationChallenges.find((challenge) => challenge.email === email) ?? null;
  }

  async saveVerificationChallenge(challenge: VerificationChallengeRecord): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const verificationChallenges = store.verificationChallenges.filter((current) => current.email !== challenge.email);
      verificationChallenges.push(challenge);
      await this.writeStore({ ...store, verificationChallenges });
    });

    return this.writeQueue;
  }

  async deleteVerificationChallengeByEmail(email: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const verificationChallenges = store.verificationChallenges.filter((challenge) => challenge.email !== email);
      await this.writeStore({ ...store, verificationChallenges });
    });

    return this.writeQueue;
  }

  private async readStore(): Promise<PersistedAuthStore> {
    try {
      const raw = await readFile(storagePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedAuthStore>;

      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        verificationChallenges: Array.isArray(parsed.verificationChallenges) ? parsed.verificationChallenges : [],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return createEmptyStore();
      }

      throw error;
    }
  }

  private async writeStore(store: PersistedAuthStore): Promise<void> {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
  }
}

const globalRepository = new FileAuthRepository();

export function getAuthRepository(): AuthRepository {
  return globalRepository;
}