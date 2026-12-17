//
// Admin "Users" tab — every user of every role.
import type { Role, UserStatus } from "@/shared/types/auth";

import { apiRequest } from "./api";

// One row in the admin "Users" table
export interface AdminUser {
  reviewPermissions?: string[];
  blockedAt?: string;
  blockReason?: string;
  _id: string;
  name: string;
  email: string;
  phone: string; // "" when the user has no number
  role: Role;
  status: UserStatus;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

// Admin "Edit user" form. Leave `password` out to keep the user's current password.
export interface UpdateUserInput {
  reviewPermissions?: string[];
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  password?: string;
}

interface UserListResponse {
  success: boolean;
  users: AdminUser[];
}

interface UserResponse {
  success: boolean;
  message?: string;
  user: AdminUser;
}

// Admin — all users (every role), newest first
export const getUsers = async (): Promise<AdminUser[]> => {
  const data = await apiRequest<UserListResponse>("/api/admin/users");

  return data.users;
};

// Admin — one user (pre-fills the edit form)
export const getUserById = async (_id: string): Promise<AdminUser> => {
  const data = await apiRequest<UserResponse>(
    `/api/admin/users/${encodeURIComponent(_id)}`,
  );

  return data.user;
};

// Admin — edit a user (and optionally set a new password)
export const updateUser = async (
  _id: string,
  input: UpdateUserInput,
): Promise<AdminUser> => {
  const data = await apiRequest<UserResponse>(
    `/api/admin/users/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.user;
};

// Admin — delete a user
export const deleteUser = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(
    `/api/admin/users/${encodeURIComponent(_id)}`,
    {
      method: "DELETE",
    },
  );
};
