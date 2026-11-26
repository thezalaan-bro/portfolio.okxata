import { z } from "zod";

export const uuid = z.string().uuid();

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, "Name is too short").max(60),
  email: z.string().trim().email("Enter a valid email").max(120),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  universityId: uuid.optional().or(z.literal("")),
  branchId: uuid.optional().or(z.literal("")),
  semesterNumber: z.coerce.number().int().min(1).max(12).optional(),
});
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1, "Password required") });

export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(400).optional().or(z.literal("")),
  universityId: uuid.optional().or(z.literal("")),
  branchId: uuid.optional().or(z.literal("")),
  programId: uuid.optional().or(z.literal("")),
  semesterNumber: z.coerce.number().int().min(1).max(12).optional().nullable(),
});

export const bookmarkSchema = z.object({
  targetType: z.enum(["resource", "past_question", "course", "forum_post", "nec_question"]),
  targetId: uuid,
});

export const submissionSchema = z.object({
  title: z.string().trim().min(5, "Title too short").max(140),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  universityId: uuid,
  branchId: uuid,
  programId: uuid.optional().or(z.literal("")),
  semesterId: uuid.optional().or(z.literal("")),
  subjectId: uuid.optional().or(z.literal("")),
  categoryId: uuid.optional().or(z.literal("")),
  kind: z.enum(["resource", "past_question"]).default("resource"),
  examYear: z.coerce.number().int().min(2000).max(2100).optional(),
  examType: z.enum(["regular", "back", "internal", "model", "practice"]).optional(),
  tags: z.string().max(200).optional().or(z.literal("")),
  sourceDeclaration: z.string().trim().min(10, "Please describe the source/ownership").max(500),
  copyrightConfirmed: z.literal("on", { message: "You must confirm the copyright declaration" }),
});

export const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

export const reportSchema = z.object({
  targetType: z.enum(["resource", "past_question", "forum_post", "forum_comment"]),
  targetId: uuid,
  reason: z.string().trim().min(5).max(500),
});

export const forumPostSchema = z.object({
  title: z.string().trim().min(8, "Title too short").max(160),
  body: z.string().trim().min(20, "Please add more detail (20+ characters)").max(8000),
  categoryId: uuid,
  isQuestion: z.boolean().default(true),
});
export const forumCommentSchema = z.object({
  postId: uuid,
  parentId: uuid.optional().nullable(),
  body: z.string().trim().min(2).max(4000),
});
export const likeSchema = z.object({ targetType: z.enum(["post", "comment"]), targetId: uuid });

export const chatSchema = z.object({
  conversationId: uuid.optional().nullable(),
  message: z.string().trim().min(1).max(4000),
  context: z
    .object({ university: z.string().max(80).optional(), branch: z.string().max(80).optional(), semester: z.string().max(40).optional(), subject: z.string().max(120).optional() })
    .optional(),
});
export const summarizeSchema = z.object({
  text: z.string().trim().min(50, "Paste at least 50 characters").max(20000),
  mode: z.enum(["short", "detailed", "exam", "chapter", "definitions", "formulas", "concepts", "revision"]),
  sourceTitle: z.string().trim().max(160).optional().or(z.literal("")),
  resourceId: uuid.optional().nullable(),
  save: z.boolean().optional(),
});
export const quizGenerateSchema = z.object({
  subject: z.string().trim().min(2).max(120),
  topic: z.string().trim().max(160).optional().or(z.literal("")),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  count: z.coerce.number().int().min(3).max(15).default(5),
  questionType: z.enum(["mcq", "true_false", "short", "numerical"]).default("mcq"),
  sourceText: z.string().max(12000).optional().or(z.literal("")),
  subjectId: uuid.optional().nullable(),
});
export const quizSubmitSchema = z.object({ quizId: uuid, answers: z.record(z.string(), z.string()) });
export const necSubmitSchema = z.object({ categoryId: uuid, answers: z.record(z.string(), z.string()) });

export const gpaSaveSchema = z.object({
  label: z.string().trim().min(1).max(80),
  kind: z.enum(["sgpa", "cgpa"]),
  gradingSystemId: uuid.optional().nullable(),
  entries: z.array(z.object({ name: z.string().max(80), credits: z.number().min(0).max(30), gradePoint: z.number().min(0).max(10) })).min(1).max(30),
});

export const noticeSchema = z.object({
  title: z.string().trim().min(5).max(200),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  universityId: uuid.optional().or(z.literal("")),
  category: z.enum(["exam", "routine", "result", "admission", "calendar", "registration", "scholarship", "general"]),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  sourceUrl: z.string().trim().url("Enter a valid URL").max(500).optional().or(z.literal("")),
  publishedAt: z.string().optional().or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
});

export const courseSchema = z.object({
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  instructorName: z.string().trim().max(100).optional().or(z.literal("")),
  universityId: uuid.optional().or(z.literal("")),
  branchId: uuid.optional().or(z.literal("")),
  subjectId: uuid.optional().or(z.literal("")),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  isPublished: z.boolean().default(false),
});
export const lessonSchema = z.object({
  courseId: uuid,
  sectionTitle: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(160),
  lessonType: z.enum(["video", "text", "pdf", "link", "assignment"]),
  videoUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
  externalUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
  contentMarkdown: z.string().max(20000).optional().or(z.literal("")),
  durationMinutes: z.coerce.number().int().min(0).max(1000).optional(),
});

export const subjectSchema = z.object({
  semesterId: uuid,
  name: z.string().trim().min(2).max(140),
  code: z.string().trim().max(30).optional().or(z.literal("")),
  creditHours: z.coerce.number().min(0).max(20).optional(),
  isElective: z.boolean().default(false),
});

export const userUpdateSchema = z.object({
  role: z.enum(["student", "contributor", "admin", "super_admin"]).optional(),
  isSuspended: z.boolean().optional(),
  suspensionReason: z.string().max(300).optional().or(z.literal("")),
});

export const gradingSystemSchema = z.object({
  name: z.string().trim().min(2).max(100),
  universityId: uuid.optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  maxGradePoint: z.coerce.number().min(1).max(10).default(4),
  isVerified: z.boolean().default(false),
  scales: z.array(z.object({ letter: z.string().min(1).max(4), gradePoint: z.coerce.number().min(0).max(10), minPercent: z.coerce.number().min(0).max(100).optional().nullable(), maxPercent: z.coerce.number().min(0).max(100).optional().nullable() })).min(1),
});
