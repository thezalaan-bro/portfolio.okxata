import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  index,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

/* ---------- Enums ---------- */
export const userRoleEnum = pgEnum("user_role", ["student", "contributor", "admin", "super_admin"]);
export const approvalStatusEnum = pgEnum("approval_status", ["pending", "approved", "rejected"]);
export const examTypeEnum = pgEnum("exam_type", ["regular", "back", "internal", "model", "practice"]);
export const solutionTypeEnum = pgEnum("solution_type", ["official", "faculty_reviewed", "student", "ai_suggested"]);
export const lessonTypeEnum = pgEnum("lesson_type", ["video", "text", "pdf", "link", "assignment"]);
export const noticeCategoryEnum = pgEnum("notice_category", [
  "exam", "routine", "result", "admission", "calendar", "registration", "scholarship", "general",
]);
export const priorityEnum = pgEnum("priority", ["low", "normal", "high", "urgent"]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "resource_approved", "resource_rejected", "new_course", "new_notice", "forum_reply", "new_comment", "announcement",
]);
export const reportStatusEnum = pgEnum("report_status", ["open", "reviewed", "dismissed", "actioned"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

/* ---------- Core academic ---------- */
export const universities = pgTable("universities", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  websiteUrl: text("website_url"),
  logoUrl: text("logo_url"),
  location: text("location"),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  ...timestamps,
});

export const faculties = pgTable("faculties", {
  id: uuid("id").primaryKey().defaultRandom(),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  ...timestamps,
}, (t) => [uniqueIndex("faculties_univ_slug").on(t.universityId, t.slug)]);

export const engineeringBranches = pgTable("engineering_branches", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  shortName: text("short_name"),
  description: text("description"),
  icon: text("icon"),
  isPriority: boolean("is_priority").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  ...timestamps,
});

export const academicPrograms = pgTable("academic_programs", {
  id: uuid("id").primaryKey().defaultRandom(),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "cascade" }).notNull(),
  facultyId: uuid("faculty_id").references(() => faculties.id, { onDelete: "set null" }),
  branchId: uuid("branch_id").references(() => engineeringBranches.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  degreeLevel: text("degree_level").default("bachelor").notNull(),
  semesterCount: integer("semester_count").default(8).notNull(),
  syllabusVersion: text("syllabus_version").default("current").notNull(),
  isCurrent: boolean("is_current").default(true).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  ...timestamps,
}, (t) => [uniqueIndex("programs_univ_slug_version").on(t.universityId, t.slug, t.syllabusVersion)]);

export const semesters = pgTable("semesters", {
  id: uuid("id").primaryKey().defaultRandom(),
  programId: uuid("program_id").references(() => academicPrograms.id, { onDelete: "cascade" }).notNull(),
  number: integer("number").notNull(),
  name: text("name").notNull(),
  ...timestamps,
}, (t) => [uniqueIndex("semesters_program_number").on(t.programId, t.number)]);

export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  code: text("code"),
  slug: text("slug").notNull(),
  creditHours: numeric("credit_hours", { precision: 4, scale: 1 }),
  description: text("description"),
  syllabusUrl: text("syllabus_url"),
  isElective: boolean("is_elective").default(false).notNull(),
  ...timestamps,
}, (t) => [uniqueIndex("subjects_semester_slug").on(t.semesterId, t.slug), index("subjects_name_idx").on(t.name)]);

export const subjectPrerequisites = pgTable("subject_prerequisites", {
  id: uuid("id").primaryKey().defaultRandom(),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "cascade" }).notNull(),
  prerequisiteId: uuid("prerequisite_id").references(() => subjects.id, { onDelete: "cascade" }).notNull(),
});

export const gradingSystems = pgTable("grading_systems", {
  id: uuid("id").primaryKey().defaultRandom(),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  maxGradePoint: numeric("max_grade_point", { precision: 4, scale: 2 }).default("4.00").notNull(),
  isVerified: boolean("is_verified").default(false).notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  ...timestamps,
});

export const gradeScales = pgTable("grade_scales", {
  id: uuid("id").primaryKey().defaultRandom(),
  gradingSystemId: uuid("grading_system_id").references(() => gradingSystems.id, { onDelete: "cascade" }).notNull(),
  letter: text("letter").notNull(),
  gradePoint: numeric("grade_point", { precision: 4, scale: 2 }).notNull(),
  minPercent: numeric("min_percent", { precision: 5, scale: 2 }),
  maxPercent: numeric("max_percent", { precision: 5, scale: 2 }),
  sortOrder: integer("sort_order").default(0).notNull(),
});

/* ---------- Users ---------- */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  role: userRoleEnum("role").default("student").notNull(),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "set null" }),
  branchId: uuid("branch_id").references(() => engineeringBranches.id, { onDelete: "set null" }),
  programId: uuid("program_id").references(() => academicPrograms.id, { onDelete: "set null" }),
  semesterNumber: integer("semester_number"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  isSuspended: boolean("is_suspended").default(false).notNull(),
  suspensionReason: text("suspension_reason"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  ...timestamps,
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userBookmarks = pgTable("user_bookmarks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  targetType: text("target_type").notNull(), // resource | past_question | course | forum_post | nec_question
  targetId: uuid("target_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("bookmarks_unique").on(t.userId, t.targetType, t.targetId)]);

export const userNotifications = pgTable("user_notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  type: notificationTypeEnum("type").notNull(),
  title: text("title").notNull(),
  body: text("body"),
  link: text("link"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("notifications_user_idx").on(t.userId, t.isRead)]);

export const recentViews = pgTable("recent_views", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  targetType: text("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  viewedAt: timestamp("viewed_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("recent_views_unique").on(t.userId, t.targetType, t.targetId)]);

export const searchHistory = pgTable("search_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  query: text("query").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------- Resources ---------- */
export const resourceCategories = pgTable("resource_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const resources = pgTable("resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "set null" }),
  branchId: uuid("branch_id").references(() => engineeringBranches.id, { onDelete: "set null" }),
  programId: uuid("program_id").references(() => academicPrograms.id, { onDelete: "set null" }),
  semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "set null" }),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  categoryId: uuid("category_id").references(() => resourceCategories.id, { onDelete: "set null" }),
  fileKey: text("file_key"), // storage key (private)
  fileName: text("file_name"),
  fileFormat: text("file_format"),
  fileSize: integer("file_size"),
  thumbnailUrl: text("thumbnail_url"),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  status: approvalStatusEnum("status").default("pending").notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  downloadCount: integer("download_count").default(0).notNull(),
  viewCount: integer("view_count").default(0).notNull(),
  tags: text("tags").array().default(sql`'{}'::text[]`).notNull(),
  sourceDeclaration: text("source_declaration"),
  reviewNote: text("review_note"),
  reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  ...timestamps,
}, (t) => [
  index("resources_subject_idx").on(t.subjectId),
  index("resources_status_idx").on(t.status, t.isPublished),
  index("resources_univ_idx").on(t.universityId, t.branchId, t.semesterId),
]);

export const resourceReports = pgTable("resource_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  targetType: text("target_type").notNull(), // resource | past_question | forum_post | forum_comment
  targetId: uuid("target_id").notNull(),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
  reason: text("reason").notNull(),
  status: reportStatusEnum("status").default("open").notNull(),
  resolvedBy: uuid("resolved_by").references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});

/* ---------- Past questions ---------- */
export const pastQuestions = pgTable("past_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "set null" }),
  branchId: uuid("branch_id").references(() => engineeringBranches.id, { onDelete: "set null" }),
  programId: uuid("program_id").references(() => academicPrograms.id, { onDelete: "set null" }),
  semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "set null" }),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  examYear: integer("exam_year").notNull(),
  examType: examTypeEnum("exam_type").default("regular").notNull(),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  fileSize: integer("file_size"),
  totalMarks: integer("total_marks"),
  durationMinutes: integer("duration_minutes"),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  status: approvalStatusEnum("status").default("pending").notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  downloadCount: integer("download_count").default(0).notNull(),
  viewCount: integer("view_count").default(0).notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  ...timestamps,
}, (t) => [index("pq_subject_year_idx").on(t.subjectId, t.examYear)]);

export const questionSolutions = pgTable("question_solutions", {
  id: uuid("id").primaryKey().defaultRandom(),
  pastQuestionId: uuid("past_question_id").references(() => pastQuestions.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  solutionType: solutionTypeEnum("solution_type").default("student").notNull(),
  contentMarkdown: text("content_markdown"),
  fileKey: text("file_key"),
  fileName: text("file_name"),
  contributedBy: uuid("contributed_by").references(() => users.id, { onDelete: "set null" }),
  status: approvalStatusEnum("status").default("pending").notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  ...timestamps,
});

/* ---------- Courses ---------- */
export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  instructorId: uuid("instructor_id").references(() => users.id, { onDelete: "set null" }),
  instructorName: text("instructor_name"),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "set null" }),
  branchId: uuid("branch_id").references(() => engineeringBranches.id, { onDelete: "set null" }),
  semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "set null" }),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  thumbnailUrl: text("thumbnail_url"),
  durationMinutes: integer("duration_minutes"),
  difficulty: text("difficulty").default("beginner").notNull(),
  isPublished: boolean("is_published").default(false).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  ...timestamps,
});

export const courseSections = pgTable("course_sections", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  ...timestamps,
});

export const courseLessons = pgTable("course_lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  sectionId: uuid("section_id").references(() => courseSections.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  lessonType: lessonTypeEnum("lesson_type").default("text").notNull(),
  contentMarkdown: text("content_markdown"),
  videoUrl: text("video_url"),
  externalUrl: text("external_url"),
  fileKey: text("file_key"),
  durationMinutes: integer("duration_minutes"),
  sortOrder: integer("sort_order").default(0).notNull(),
  isFreePreview: boolean("is_free_preview").default(true).notNull(),
  ...timestamps,
});

export const courseEnrollments = pgTable("course_enrollments", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).defaultNow().notNull(),
  lastLessonId: uuid("last_lesson_id"),
}, (t) => [uniqueIndex("enrollments_unique").on(t.courseId, t.userId)]);

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id").references(() => courseLessons.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("lesson_progress_unique").on(t.lessonId, t.userId)]);

/* ---------- AI ---------- */
export const aiConversations = pgTable("ai_conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  context: jsonb("context").$type<{ university?: string; branch?: string; semester?: string; subject?: string }>(),
  ...timestamps,
}, (t) => [index("ai_conv_user_idx").on(t.userId)]);

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").references(() => aiConversations.id, { onDelete: "cascade" }).notNull(),
  role: text("role").notNull(), // user | assistant | system
  content: text("content").notNull(),
  tokensUsed: integer("tokens_used"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiUsageLogs = pgTable("ai_usage_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  feature: text("feature").notNull(), // chat | summarize | quiz
  model: text("model"),
  promptTokens: integer("prompt_tokens"),
  completionTokens: integer("completion_tokens"),
  success: boolean("success").default(true).notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("ai_usage_user_idx").on(t.userId, t.createdAt)]);

export const aiSummaries = pgTable("ai_summaries", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  resourceId: uuid("resource_id").references(() => resources.id, { onDelete: "set null" }),
  mode: text("mode").notNull(),
  sourceTitle: text("source_title"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------- Quizzes ---------- */
export const quizzes = pgTable("quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  topic: text("topic"),
  difficulty: text("difficulty").default("medium").notNull(),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  isPublic: boolean("is_public").default(false).notNull(),
  ...timestamps,
});

export const quizQuestions = pgTable("quiz_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  quizId: uuid("quiz_id").references(() => quizzes.id, { onDelete: "cascade" }).notNull(),
  questionType: text("question_type").default("mcq").notNull(),
  prompt: text("prompt").notNull(),
  explanation: text("explanation"),
  correctAnswer: text("correct_answer"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const quizOptions = pgTable("quiz_options", {
  id: uuid("id").primaryKey().defaultRandom(),
  questionId: uuid("question_id").references(() => quizQuestions.id, { onDelete: "cascade" }).notNull(),
  label: text("label").notNull(),
  isCorrect: boolean("is_correct").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  quizId: uuid("quiz_id").references(() => quizzes.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  score: integer("score").default(0).notNull(),
  total: integer("total").default(0).notNull(),
  answers: jsonb("answers").$type<Record<string, string>>(),
  completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------- Community ---------- */
export const forumCategories = pgTable("forum_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const forumPosts = pgTable("forum_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id").references(() => forumCategories.id, { onDelete: "set null" }),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isQuestion: boolean("is_question").default(true).notNull(),
  isPinned: boolean("is_pinned").default(false).notNull(),
  isLocked: boolean("is_locked").default(false).notNull(),
  viewCount: integer("view_count").default(0).notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  ...timestamps,
}, (t) => [index("forum_posts_cat_idx").on(t.categoryId, t.createdAt)]);

export const forumComments = pgTable("forum_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").references(() => forumPosts.id, { onDelete: "cascade" }).notNull(),
  parentId: uuid("parent_id"),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  body: text("body").notNull(),
  isAccepted: boolean("is_accepted").default(false).notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  ...timestamps,
});

export const forumLikes = pgTable("forum_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  targetType: text("target_type").notNull(), // post | comment
  targetId: uuid("target_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("forum_likes_unique").on(t.userId, t.targetType, t.targetId)]);

/* ---------- Notices ---------- */
export const notices = pgTable("notices", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "set null" }),
  category: noticeCategoryEnum("category").default("general").notNull(),
  priority: priorityEnum("priority").default("normal").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  sourceUrl: text("source_url"),
  attachmentKey: text("attachment_key"),
  attachmentName: text("attachment_name"),
  isPublished: boolean("is_published").default(false).notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  ...timestamps,
});

export const examRoutines = pgTable("exam_routines", {
  id: uuid("id").primaryKey().defaultRandom(),
  noticeId: uuid("notice_id").references(() => notices.id, { onDelete: "cascade" }),
  universityId: uuid("university_id").references(() => universities.id, { onDelete: "cascade" }).notNull(),
  programId: uuid("program_id").references(() => academicPrograms.id, { onDelete: "set null" }),
  semesterId: uuid("semester_id").references(() => semesters.id, { onDelete: "set null" }),
  subjectId: uuid("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  examDate: timestamp("exam_date", { withTimezone: true }).notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  note: text("note"),
  ...timestamps,
});

/* ---------- Calculator ---------- */
export const savedGpaCalculations = pgTable("saved_gpa_calculations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  gradingSystemId: uuid("grading_system_id").references(() => gradingSystems.id, { onDelete: "set null" }),
  label: text("label").notNull(),
  kind: text("kind").default("sgpa").notNull(), // sgpa | cgpa
  entries: jsonb("entries").$type<{ name: string; credits: number; gradePoint: number }[]>().notNull(),
  result: numeric("result", { precision: 5, scale: 3 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------- NEC ---------- */
export const necCategories = pgTable("nec_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  discipline: text("discipline").notNull(), // civil | computer | general ...
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const necQuestions = pgTable("nec_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id").references(() => necCategories.id, { onDelete: "cascade" }).notNull(),
  prompt: text("prompt").notNull(),
  explanation: text("explanation"),
  difficulty: text("difficulty").default("medium").notNull(),
  isOfficial: boolean("is_official").default(false).notNull(),
  sourceNote: text("source_note"),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  isPublished: boolean("is_published").default(true).notNull(),
  ...timestamps,
});

export const necOptions = pgTable("nec_options", {
  id: uuid("id").primaryKey().defaultRandom(),
  questionId: uuid("question_id").references(() => necQuestions.id, { onDelete: "cascade" }).notNull(),
  label: text("label").notNull(),
  isCorrect: boolean("is_correct").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const necAttempts = pgTable("nec_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  categoryId: uuid("category_id").references(() => necCategories.id, { onDelete: "set null" }),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  answers: jsonb("answers").$type<Record<string, string>>(),
  completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ---------- System ---------- */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("audit_actor_idx").on(t.actorId, t.createdAt)]);

export const platformAnnouncements = pgTable("platform_announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  ...timestamps,
});

/* ---------- Relations (subset used by relational queries) ---------- */
export const universitiesRelations = relations(universities, ({ many }) => ({
  programs: many(academicPrograms),
  faculties: many(faculties),
}));
export const programsRelations = relations(academicPrograms, ({ one, many }) => ({
  university: one(universities, { fields: [academicPrograms.universityId], references: [universities.id] }),
  branch: one(engineeringBranches, { fields: [academicPrograms.branchId], references: [engineeringBranches.id] }),
  semesters: many(semesters),
}));
export const semestersRelations = relations(semesters, ({ one, many }) => ({
  program: one(academicPrograms, { fields: [semesters.programId], references: [academicPrograms.id] }),
  subjects: many(subjects),
}));
export const subjectsRelations = relations(subjects, ({ one }) => ({
  semester: one(semesters, { fields: [subjects.semesterId], references: [semesters.id] }),
}));

export type User = typeof users.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type PastQuestion = typeof pastQuestions.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Notice = typeof notices.$inferSelect;
export type UserRole = (typeof userRoleEnum.enumValues)[number];
