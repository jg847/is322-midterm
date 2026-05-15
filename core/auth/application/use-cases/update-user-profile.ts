import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { assertValidUsername, normalizeUsername } from "@/core/auth/domain/auth-username";
import type { AuthUser } from "@/core/auth/domain/auth-records";

export async function updateUserProfile(
  userId: string,
  input: { username: string },
  authRepository: AuthRepository,
): Promise<AuthUser | null> {
  const user = await authRepository.getUserById(userId);

  if (!user) {
    return null;
  }

  const username = normalizeUsername(input.username);
  assertValidUsername(username);

  const updatedUser: AuthUser = {
    ...user,
    username,
    updatedAt: new Date().toISOString(),
  };

  await authRepository.saveUser(updatedUser);

  return updatedUser;
}