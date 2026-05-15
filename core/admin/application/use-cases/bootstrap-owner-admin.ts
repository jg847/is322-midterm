import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { AuthUser } from "@/core/auth/domain/auth-records";

export async function canBootstrapOwnerAdmin(authRepository: AuthRepository): Promise<boolean> {
  const users = await authRepository.listUsers();
  return !users.some((user) => user.role === "owner_admin" && user.status === "active");
}

export async function bootstrapOwnerAdmin(userId: string, authRepository: AuthRepository): Promise<AuthUser> {
  const allowed = await canBootstrapOwnerAdmin(authRepository);

  if (!allowed) {
    throw new Error("An owner/admin is already configured for this deployment.");
  }

  const user = await authRepository.getUserById(userId);

  if (!user || user.status !== "active") {
    throw new Error("Authenticated user not found.");
  }

  const nextUser: AuthUser = {
    ...user,
    role: "owner_admin",
    updatedAt: new Date().toISOString(),
  };

  await authRepository.saveUser(nextUser);

  return nextUser;
}