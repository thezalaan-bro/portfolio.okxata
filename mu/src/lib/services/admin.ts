import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
export async function adminStats() {
  const r = await db.execute<Record<string, number>>(sql`select
    (select count(*)::int from users) as students,
    (select count(*)::int from resources where deleted_at is null) as resources,
    (select count(*)::int from resources where status='approved' and is_published) as published_notes,
    (select count(*)::int from past_questions where deleted_at is null) as questions,
    (select count(*)::int from courses where deleted_at is null) as courses,
    (select count(*)::int from resources where status='pending') + (select count(*)::int from past_questions where status='pending') + (select count(*)::int from question_solutions where status='pending') as pending,
    (select count(*)::int from notices where is_published) as notices,
    (select count(*)::int from ai_usage_logs where created_at > now() - interval '30 days') as ai_requests_30d,
    (select coalesce(sum(prompt_tokens + completion_tokens),0)::int from ai_usage_logs where created_at > now() - interval '30 days') as ai_tokens_30d,
    (select count(*)::int from resource_reports where status='open') as open_reports,
    (select count(*)::int from forum_posts where deleted_at is null) as posts`);
  return r.rows[0];
}
