// wahano-insurance/server/types/express.d.ts
//
// Tells TypeScript that `protect` middleware attaches the logged-in user to req.user.
import type { UserDocument } from "../models/User.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}

export {};
