export type CurrentSession = {
  userId: string;
  email: string | null;
  username: string | null;
  isAuthenticated: boolean;
  role: "public" | "user" | "owner_admin";
};

export interface CurrentSessionProvider {
  getCurrentSession(): Promise<CurrentSession>;
}