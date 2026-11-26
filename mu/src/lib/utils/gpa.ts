export interface GpaEntry {
  name: string;
  credits: number;
  gradePoint: number;
}

/**
 * SGPA = Σ(credit × grade point) / Σ(credit)
 * Pure function used by the calculator UI, the API and unit tests.
 */
export function calculateSgpa(entries: GpaEntry[]): number {
  const valid = entries.filter((e) => e.credits > 0 && Number.isFinite(e.gradePoint));
  const totalCredits = valid.reduce((s, e) => s + e.credits, 0);
  if (totalCredits === 0) return 0;
  const weighted = valid.reduce((s, e) => s + e.credits * e.gradePoint, 0);
  return Math.round((weighted / totalCredits) * 1000) / 1000;
}

/**
 * CGPA = Σ(semester credits × SGPA) / Σ(semester credits)
 */
export function calculateCgpa(semesters: { credits: number; sgpa: number }[]): number {
  return calculateSgpa(semesters.map((s, i) => ({ name: `Sem ${i + 1}`, credits: s.credits, gradePoint: s.sgpa })));
}

export function percentToGradePoint(
  percent: number,
  scale: { gradePoint: number; minPercent: number | null; maxPercent: number | null }[],
): number | null {
  const match = scale.find(
    (s) => s.minPercent !== null && percent >= s.minPercent && (s.maxPercent === null || percent <= s.maxPercent),
  );
  return match ? match.gradePoint : null;
}
