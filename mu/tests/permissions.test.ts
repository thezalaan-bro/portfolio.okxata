import { test } from "node:test";
import assert from "node:assert/strict";
import { canManageUsers, hasRole, isAdmin } from "../src/lib/permissions";

test("role hierarchy", () => {
  assert.equal(hasRole("student", "contributor"), false);
  assert.equal(hasRole("contributor", "student"), true);
  assert.equal(isAdmin("admin"), true);
  assert.equal(isAdmin("super_admin"), true);
  assert.equal(isAdmin("student"), false);
  assert.equal(isAdmin(null), false);
});
test("admins cannot manage admins; super admins can", () => {
  assert.equal(canManageUsers("admin", "student"), true);
  assert.equal(canManageUsers("admin", "admin"), false);
  assert.equal(canManageUsers("admin", "super_admin"), false);
  assert.equal(canManageUsers("super_admin", "admin"), true);
});
