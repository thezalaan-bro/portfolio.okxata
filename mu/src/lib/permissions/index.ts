import type { UserRole } from "@/db/schema";

const ROLE_RANK: Record<UserRole, number> = { student: 0, contributor: 1, admin: 2, super_admin: 3 };

export function hasRole(role: UserRole | undefined | null, required: UserRole) {
  if (!role) return false;
  return ROLE_RANK[role] >= ROLE_RANK[required];
}
export const isAdmin = (role?: UserRole | null) => hasRole(role, "admin");
export const isSuperAdmin = (role?: UserRole | null) => hasRole(role, "super_admin");
export const canContribute = (role?: UserRole | null) => hasRole(role, "student"); // all registered users may submit; publishing requires admin review
export const canModerate = (role?: UserRole | null) => hasRole(role, "admin");
export function canManageUsers(actor: UserRole, target: UserRole) {
  // admins cannot modify other admins; only super admins can
  if (actor === "super_admin") return true;
  return actor === "admin" && ROLE_RANK[target] < ROLE_RANK.admin;
}
