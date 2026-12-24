// apps/mobile/src/types/Driver.ts

// Signed-in user returned by GET /api/auth/me
export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
}