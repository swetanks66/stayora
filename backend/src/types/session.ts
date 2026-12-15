import type { UserRole } from "../models/User";

export type SessionClaims = {
  id: string;
  userType: UserRole;
  email: string;
};
