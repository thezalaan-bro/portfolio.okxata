import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export type SearchHit = { type: "resource" | "past_question" | "course" | "notice" | "forum_post" | "subject"; id: string; title: string; subtitle: string | null; href: string; rank: number };

/** PostgreSQL full-text search across all public content, unioned and ranked. */
export async function globalSearch(q: string, limit = 30, type?: string) {
  const term = q.trim();
  if (term.length < 2) return [];
  const tsq = sql`plainto_tsquery('english', ${term})`;
  const like = `%${term}%`;
  const rows = await db.execute<SearchHit>(sql`
    select * from (
      select 'resource'::text as type, r.id::text as id, r.title, coalesce(s.name,'') as subtitle, '/notes/' || r.slug as href,
        ts_rank(to_tsvector('english', r.title || ' ' || coalesce(r.description,'') || ' ' || coalesce(s.name,'')), ${tsq}) + (case when r.title ilike ${like} then 0.5 else 0 end) as rank
      from resources r left join subjects s on s.id = r.subject_id
      where r.status='approved' and r.is_published and r.deleted_at is null and (to_tsvector('english', r.title || ' ' || coalesce(r.description,'') || ' ' || coalesce(s.name,'')) @@ ${tsq} or r.title ilike ${like})
      union all
      select 'past_question', p.id::text, p.title, coalesce(s.name,'') || ' · ' || p.exam_year::text, '/past-questions/' || p.id::text,
        ts_rank(to_tsvector('english', p.title || ' ' || coalesce(s.name,'')), ${tsq}) + (case when p.title ilike ${like} then 0.5 else 0 end)
      from past_questions p left join subjects s on s.id = p.subject_id
      where p.status='approved' and p.is_published and p.deleted_at is null and (to_tsvector('english', p.title || ' ' || coalesce(s.name,'')) @@ ${tsq} or p.title ilike ${like} or s.name ilike ${like})
      union all
      select 'course', c.id::text, c.title, coalesce(c.instructor_name,''), '/courses/' || c.slug,
        ts_rank(to_tsvector('english', c.title || ' ' || coalesce(c.description,'')), ${tsq}) + (case when c.title ilike ${like} then 0.5 else 0 end)
      from courses c where c.is_published and c.deleted_at is null and (to_tsvector('english', c.title || ' ' || coalesce(c.description,'')) @@ ${tsq} or c.title ilike ${like})
      union all
      select 'notice', n.id::text, n.title, n.category::text, '/notices/' || n.slug,
        ts_rank(to_tsvector('english', n.title || ' ' || coalesce(n.description,'')), ${tsq}) + (case when n.title ilike ${like} then 0.5 else 0 end)
      from notices n where n.is_published and (to_tsvector('english', n.title || ' ' || coalesce(n.description,'')) @@ ${tsq} or n.title ilike ${like})
      union all
      select 'forum_post', f.id::text, f.title, 'Community', '/community/' || f.id::text,
        ts_rank(to_tsvector('english', f.title || ' ' || f.body), ${tsq}) + (case when f.title ilike ${like} then 0.5 else 0 end)
      from forum_posts f where f.deleted_at is null and (to_tsvector('english', f.title || ' ' || f.body) @@ ${tsq} or f.title ilike ${like})
      union all
      select 'subject', s.id::text, s.name, coalesce(s.code,'') || ' · ' || sm.name, '/universities/' || u.slug || '/' || ap.slug || '/' || sm.number::text || '/' || s.slug,
        (case when s.name ilike ${like} then 1 else 0 end)
      from subjects s join semesters sm on sm.id = s.semester_id join academic_programs ap on ap.id = sm.program_id join universities u on u.id = ap.university_id
      where s.name ilike ${like} or s.code ilike ${like}
    ) hits
    ${type ? sql`where type = ${type}` : sql``}
    order by rank desc, title asc
    limit ${limit}
  `);
  return rows.rows;
}
