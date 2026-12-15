import type { SessionClaims } from "./session";

declare global {
  namespace Express {
    interface Request {
      user?: SessionClaims;
    }
  }
}

export {};
