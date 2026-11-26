import { test } from "node:test";
import assert from "node:assert/strict";
import { registerSchema, submissionSchema, forumPostSchema } from "../src/lib/validation";
import { slugify, formatBytes } from "../src/lib/utils";

test("register schema rejects weak input", () => {
  assert.equal(registerSchema.safeParse({ displayName: "A", email: "bad", password: "short" }).success, false);
  assert.equal(registerSchema.safeParse({ displayName: "Asha", email: "asha@example.com", password: "longenough1" }).success, true);
});
test("submission requires copyright confirmation", () => {
  const base = { title: "Fluid mechanics notes", universityId: "4a1f1a9e-9c62-4c77-9f78-6c0d0a1b2c3d", branchId: "4a1f1a9e-9c62-4c77-9f78-6c0d0a1b2c3e", sourceDeclaration: "My own handwritten notes" };
  assert.equal(submissionSchema.safeParse(base).success, false);
  assert.equal(submissionSchema.safeParse({ ...base, copyrightConfirmed: "on" }).success, true);
});
test("forum post minimum lengths", () => {
  assert.equal(forumPostSchema.safeParse({ title: "short", body: "x", categoryId: "4a1f1a9e-9c62-4c77-9f78-6c0d0a1b2c3d" }).success, false);
});
test("utils", () => {
  assert.equal(slugify("Data Structures & Algorithms"), "data-structures-algorithms");
  assert.equal(formatBytes(2048), "2.0 KB");
});
