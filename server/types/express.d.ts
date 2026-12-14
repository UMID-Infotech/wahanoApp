//
// Tells TypeScript that `protect` middleware attaches the logged-in user to req.user.
import type { UserDocument } from "../modules/users/User.js";

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}

export {};
