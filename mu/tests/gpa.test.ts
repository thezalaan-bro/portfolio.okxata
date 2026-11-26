import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateCgpa, calculateSgpa, percentToGradePoint } from "../src/lib/utils/gpa";

test("SGPA weighted average", () => {
  assert.equal(calculateSgpa([{ name: "A", credits: 3, gradePoint: 4 }, { name: "B", credits: 1, gradePoint: 2 }]), 3.5);
});
test("SGPA ignores zero-credit rows and empty input", () => {
  assert.equal(calculateSgpa([]), 0);
  assert.equal(calculateSgpa([{ name: "x", credits: 0, gradePoint: 4 }, { name: "y", credits: 2, gradePoint: 3 }]), 3);
});
test("CGPA weighted by semester credits", () => {
  assert.equal(calculateCgpa([{ credits: 20, sgpa: 3 }, { credits: 10, sgpa: 3.6 }]), 3.2);
});
test("percent → grade point mapping", () => {
  const scale = [{ gradePoint: 4, minPercent: 90, maxPercent: 100 }, { gradePoint: 3, minPercent: 80, maxPercent: 89.99 }];
  assert.equal(percentToGradePoint(95, scale), 4);
  assert.equal(percentToGradePoint(85, scale), 3);
  assert.equal(percentToGradePoint(10, scale), null);
});
