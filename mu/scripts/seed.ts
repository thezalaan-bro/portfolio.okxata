/**
 * Seed script: academic structure + explicitly labelled demo content.
 * Run: npm run db:seed
 * - Universities, branches, programs/semesters, resource & forum categories, NEC categories: structural data.
 * - Subject lists for MU Civil/Computer are an indicative structure and MUST be verified against the
 *   official MU syllabus by an administrator (they are flagged by the "Verify against official syllabus" note).
 * - Demo records (resources, notices, course, forum post) are flagged is_demo = true and visibly labelled.
 */
import "dotenv/config";
import { eq, sql } from "drizzle-orm";
import { db, pool } from "../src/db";
import * as s from "../src/db/schema";
import { hashPassword } from "../src/lib/auth/password";
import { slugify } from "../src/lib/utils";

async function main() {
  const [existing] = await db.select({ c: sql<number>`count(*)::int` }).from(s.universities);
  if (existing.c > 0) {
    console.log("Seed skipped: universities already exist.");
    return;
  }

  /* Universities */
  const uniRows = await db
    .insert(s.universities)
    .values([
      { name: "Mid-West University", shortName: "MU", slug: "mid-west-university", location: "Birendranagar, Surkhet", websiteUrl: "https://www.mu.edu.np", isFeatured: true, sortOrder: 0, description: "Mid-West University (MU) is a public university in Surkhet, Nepal. Its School of Engineering offers Bachelor programs in Civil and Computer Engineering." },
      { name: "Tribhuvan University – Institute of Engineering", shortName: "TU-IOE", slug: "tu-ioe", location: "Pulchowk, Lalitpur", websiteUrl: "https://ioe.tu.edu.np", sortOrder: 1, description: "The Institute of Engineering under Tribhuvan University is Nepal's oldest and largest engineering institution." },
      { name: "Pokhara University", shortName: "PU", slug: "pokhara-university", location: "Pokhara, Kaski", websiteUrl: "https://pu.edu.np", sortOrder: 2, description: "Pokhara University offers engineering programs through its constituent and affiliated colleges." },
      { name: "Kathmandu University", shortName: "KU", slug: "kathmandu-university", location: "Dhulikhel, Kavre", websiteUrl: "https://ku.edu.np", sortOrder: 3, description: "Kathmandu University School of Engineering is an autonomous, not-for-profit institution." },
      { name: "Purbanchal University", shortName: "PurU", slug: "purbanchal-university", location: "Biratnagar, Morang", websiteUrl: "https://puexam.edu.np", sortOrder: 4, description: "Purbanchal University offers engineering degrees through affiliated colleges in eastern Nepal." },
    ])
    .returning();
  const mu = uniRows[0];

  const [muFaculty] = await db.insert(s.faculties).values({ universityId: mu.id, name: "School of Engineering", slug: "school-of-engineering" }).returning();

  /* Branches */
  const branchRows = await db
    .insert(s.engineeringBranches)
    .values([
      { name: "Civil Engineering", slug: "civil", shortName: "Civil", icon: "Building2", isPriority: true, sortOrder: 0, description: "Structures, geotechnics, hydraulics, transportation and construction management." },
      { name: "Computer Engineering", slug: "computer", shortName: "Computer", icon: "Cpu", isPriority: true, sortOrder: 1, description: "Programming, data structures, networks, databases, AI and software systems." },
      { name: "Electronics, Communication & Information Engineering", slug: "electronics", shortName: "ECE", icon: "Radio", sortOrder: 2 },
      { name: "Electrical Engineering", slug: "electrical", shortName: "Electrical", icon: "Zap", sortOrder: 3 },
      { name: "Mechanical Engineering", slug: "mechanical", shortName: "Mechanical", icon: "Cog", sortOrder: 4 },
      { name: "Software Engineering", slug: "software", shortName: "Software", icon: "Code2", sortOrder: 5 },
      { name: "Architecture", slug: "architecture", shortName: "Arch", icon: "PenTool", sortOrder: 6 },
      { name: "Geomatics Engineering", slug: "geomatics", shortName: "Geomatics", icon: "Map", sortOrder: 7 },
      { name: "Automobile Engineering", slug: "automobile", shortName: "Automobile", icon: "Car", sortOrder: 8 },
    ])
    .returning();
  const civil = branchRows[0];
  const computer = branchRows[1];

  /* MU programs: BE Civil, BE Computer (8 semesters). Subject lists are indicative — verify. */
  const programs = await db
    .insert(s.academicPrograms)
    .values([
      { universityId: mu.id, facultyId: muFaculty.id, branchId: civil.id, name: "Bachelor of Engineering in Civil Engineering", slug: "be-civil", semesterCount: 8, syllabusVersion: "current" },
      { universityId: mu.id, facultyId: muFaculty.id, branchId: computer.id, name: "Bachelor of Engineering in Computer Engineering", slug: "be-computer", semesterCount: 8, syllabusVersion: "current" },
    ])
    .returning();

  const ord = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth"];
  const semMap: Record<string, Record<number, string>> = {};
  for (const p of programs) {
    semMap[p.id] = {};
    for (let n = 1; n <= p.semesterCount; n++) {
      const [sem] = await db.insert(s.semesters).values({ programId: p.id, number: n, name: `${ord[n - 1]} Semester` }).returning();
      semMap[p.id][n] = sem.id;
    }
  }

  // Indicative subject structures (common across Nepali BE curricula). Admins must verify codes/credits.
  const civilSubjects: Record<number, [string, string, number][]> = {
    1: [["Engineering Mathematics I", "MTH 101", 3], ["Engineering Physics", "PHY 101", 4], ["Computer Programming", "CMP 101", 3], ["Engineering Drawing I", "CE 101", 2], ["Applied Mechanics", "CE 102", 3], ["Communication English", "ENG 101", 2]],
    2: [["Engineering Mathematics II", "MTH 102", 3], ["Engineering Chemistry", "CHM 101", 4], ["Engineering Drawing II", "CE 103", 2], ["Basic Electrical Engineering", "EE 101", 3], ["Workshop Technology", "ME 101", 1], ["Strength of Materials", "CE 104", 3]],
    3: [["Engineering Mathematics III", "MTH 201", 3], ["Surveying I", "CE 201", 3], ["Fluid Mechanics", "CE 202", 3], ["Structural Analysis I", "CE 203", 3], ["Engineering Geology", "CE 204", 2], ["Building Technology", "CE 205", 2]],
    4: [["Numerical Methods", "MTH 202", 3], ["Surveying II", "CE 206", 3], ["Hydraulics", "CE 207", 3], ["Structural Analysis II", "CE 208", 3], ["Soil Mechanics", "CE 209", 3], ["Concrete Technology", "CE 210", 2]],
    5: [["Probability & Statistics", "MTH 301", 3], ["Design of Steel Structures", "CE 301", 3], ["Foundation Engineering", "CE 302", 3], ["Water Supply Engineering", "CE 303", 3], ["Transportation Engineering I", "CE 304", 3], ["Engineering Hydrology", "CE 305", 2]],
    6: [["Design of RCC Structures", "CE 306", 3], ["Sanitary Engineering", "CE 307", 3], ["Transportation Engineering II", "CE 308", 3], ["Irrigation & Drainage", "CE 309", 3], ["Estimating & Costing", "CE 310", 3], ["Survey Camp", "CE 311", 2]],
    7: [["Hydropower Engineering", "CE 401", 3], ["Construction Project Management", "CE 402", 3], ["Engineering Economics", "MGT 401", 3], ["Elective I", "CE 403", 3], ["Project I", "CE 404", 2]],
    8: [["Professional Practice & Ethics", "CE 405", 2], ["Earthquake Resistant Design", "CE 406", 3], ["Elective II", "CE 407", 3], ["Project II", "CE 408", 4], ["Internship / Field Work", "CE 409", 2]],
  };
  const computerSubjects: Record<number, [string, string, number][]> = {
    1: [["Engineering Mathematics I", "MTH 101", 3], ["Engineering Physics", "PHY 101", 4], ["Computer Programming (C)", "CMP 101", 3], ["Engineering Drawing", "CE 101", 2], ["Basic Electrical Engineering", "EE 101", 3], ["Communication English", "ENG 101", 2]],
    2: [["Engineering Mathematics II", "MTH 102", 3], ["Engineering Chemistry", "CHM 101", 4], ["Object Oriented Programming (C++)", "CMP 102", 3], ["Digital Logic", "CMP 103", 3], ["Electronic Devices & Circuits", "EX 101", 3], ["Applied Mechanics", "CE 102", 3]],
    3: [["Engineering Mathematics III", "MTH 201", 3], ["Data Structures & Algorithms", "CMP 201", 3], ["Microprocessors", "CMP 202", 3], ["Discrete Structures", "CMP 203", 3], ["Electrical Circuits & Machines", "EE 201", 3], ["Instrumentation I", "EX 201", 3]],
    4: [["Numerical Methods", "MTH 202", 3], ["Database Management Systems", "CMP 204", 3], ["Computer Organization & Architecture", "CMP 205", 3], ["Theory of Computation", "CMP 206", 3], ["Object Oriented Analysis & Design", "CMP 207", 3], ["Computer Graphics", "CMP 208", 3]],
    5: [["Probability & Statistics", "MTH 301", 3], ["Operating Systems", "CMP 301", 3], ["Computer Networks", "CMP 302", 3], ["Software Engineering", "CMP 303", 3], ["Artificial Intelligence", "CMP 304", 3], ["Embedded Systems", "CMP 305", 3]],
    6: [["Compiler Design", "CMP 306", 3], ["Distributed Systems", "CMP 307", 3], ["Web Technology", "CMP 308", 3], ["Simulation & Modeling", "CMP 309", 3], ["Engineering Economics", "MGT 301", 3], ["Minor Project", "CMP 310", 2]],
    7: [["Machine Learning", "CMP 401", 3], ["Information Security", "CMP 402", 3], ["Project Management", "MGT 401", 3], ["Elective I", "CMP 403", 3], ["Major Project I", "CMP 404", 2]],
    8: [["Professional Practice & Ethics", "CMP 405", 2], ["Cloud Computing", "CMP 406", 3], ["Elective II", "CMP 407", 3], ["Major Project II", "CMP 408", 4], ["Internship", "CMP 409", 2]],
  };
  const subjectIds: Record<string, string> = {};
  for (const [p, map] of [[programs[0], civilSubjects], [programs[1], computerSubjects]] as const) {
    for (const [n, list] of Object.entries(map)) {
      for (const [name, code, credit] of list) {
        const [sub] = await db
          .insert(s.subjects)
          .values({ semesterId: semMap[p.id][Number(n)], name, code, slug: slugify(name), creditHours: String(credit), isElective: name.startsWith("Elective"), description: "Indicative subject entry — verify code and credit hours against the official MU syllabus." })
          .returning();
        subjectIds[`${p.slug}-${n}-${slugify(name)}`] = sub.id;
      }
    }
  }

  /* Resource categories */
  await db.insert(s.resourceCategories).values(
    ["Lecture Notes", "Handwritten Notes", "PDF Books", "Reference Materials", "Lab Reports", "Assignments", "Practical Manuals", "Formula Sheets", "Revision Notes", "Model Questions"].map((n, i) => ({ name: n, slug: slugify(n), sortOrder: i })),
  );
  const cats = await db.select().from(s.resourceCategories);

  /* Forum categories */
  await db.insert(s.forumCategories).values(
    ["Civil Engineering", "Computer Engineering", "Mathematics", "Programming", "Engineering Drawing", "Exam Preparation", "General Academic Discussion"].map((n, i) => ({ name: n, slug: slugify(n), sortOrder: i })),
  );

  /* Grading systems — configurable; flagged unverified until an admin confirms */
  const [gs4] = await db.insert(s.gradingSystems).values({ name: "Generic 4.0 letter-grade scale", description: "Common 4-point scale (A=4.0 … F=0). Verify your university's official grade-point mapping before relying on it.", maxGradePoint: "4.00", isDefault: true, isVerified: false }).returning();
  await db.insert(s.gradeScales).values([
    ["A", 4.0, 90, 100], ["A-", 3.7, 85, 89.99], ["B+", 3.3, 80, 84.99], ["B", 3.0, 75, 79.99], ["B-", 2.7, 70, 74.99], ["C+", 2.3, 65, 69.99], ["C", 2.0, 60, 64.99], ["C-", 1.7, 55, 59.99], ["D", 1.0, 50, 54.99], ["F", 0, 0, 49.99],
  ].map(([l, gp, mn, mx], i) => ({ gradingSystemId: gs4.id, letter: String(l), gradePoint: String(gp), minPercent: String(mn), maxPercent: String(mx), sortOrder: i })));
  const [gsMu] = await db.insert(s.gradingSystems).values({ universityId: mu.id, name: "Mid-West University (configure & verify)", description: "Placeholder scale for MU. An administrator should edit this to match the official MU examination regulations.", maxGradePoint: "4.00", isVerified: false }).returning();
  await db.insert(s.gradeScales).values([["A", 4.0], ["A-", 3.7], ["B+", 3.3], ["B", 3.0], ["B-", 2.7], ["C+", 2.3], ["C", 2.0], ["D", 1.0], ["F", 0]].map(([l, gp], i) => ({ gradingSystemId: gsMu.id, letter: String(l), gradePoint: String(gp), sortOrder: i })));

  /* NEC categories (community practice content, not official NEC papers) */
  const necCats = await db.insert(s.necCategories).values([
    { name: "Engineering Fundamentals", slug: "fundamentals", discipline: "general", sortOrder: 0, description: "Mathematics, mechanics, basic sciences and professional ethics." },
    { name: "Civil Engineering Core", slug: "civil-core", discipline: "civil", sortOrder: 1, description: "Structures, geotech, hydraulics, transportation, surveying." },
    { name: "Computer Engineering Core", slug: "computer-core", discipline: "computer", sortOrder: 2, description: "Programming, DSA, OS, networks, databases, software engineering." },
  ]).returning();

  /* Admin + demo users */
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@noteofmu.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const [admin] = await db.insert(s.users).values({ email: adminEmail, passwordHash: await hashPassword(adminPassword), displayName: "Platform Admin", role: "super_admin", universityId: mu.id, emailVerifiedAt: new Date() }).returning();
  const [demoStudent] = await db.insert(s.users).values({ email: "student@noteofmu.local", passwordHash: await hashPassword("Student123!"), displayName: "Demo Student", role: "student", universityId: mu.id, branchId: computer.id, programId: programs[1].id, semesterNumber: 3, emailVerifiedAt: new Date(), bio: "Demo account created by the seed script." }).returning();

  /* NEC demo practice questions (community-created, clearly non-official) */
  const necQ = [
    { cat: necCats[0].id, prompt: "The SI unit of stress is:", opts: [["Newton", false], ["Pascal", true], ["Joule", false], ["Watt", false]], exp: "Stress = Force / Area → N/m² = Pascal." },
    { cat: necCats[0].id, prompt: "The derivative of sin(x) with respect to x is:", opts: [["cos(x)", true], ["−cos(x)", false], ["−sin(x)", false], ["tan(x)", false]], exp: "d/dx sin x = cos x." },
    { cat: necCats[1].id, prompt: "The ratio of lateral strain to longitudinal strain is called:", opts: [["Modulus of elasticity", false], ["Poisson's ratio", true], ["Bulk modulus", false], ["Shear modulus", false]], exp: "Poisson's ratio ν = lateral strain / longitudinal strain." },
    { cat: necCats[1].id, prompt: "In a simply supported beam with a central point load W and span L, the maximum bending moment is:", opts: [["WL/2", false], ["WL/4", true], ["WL/8", false], ["WL", false]], exp: "M_max = WL/4 at mid-span." },
    { cat: necCats[2].id, prompt: "The worst-case time complexity of binary search on a sorted array of n elements is:", opts: [["O(n)", false], ["O(log n)", true], ["O(n log n)", false], ["O(1)", false]], exp: "Each step halves the search space." },
    { cat: necCats[2].id, prompt: "Which layer of the OSI model is responsible for end-to-end delivery and flow control?", opts: [["Network", false], ["Transport", true], ["Session", false], ["Data link", false]], exp: "The transport layer (e.g. TCP) handles end-to-end delivery." },
  ];
  for (const q of necQ) {
    const [row] = await db.insert(s.necQuestions).values({ categoryId: q.cat, prompt: q.prompt, explanation: q.exp, isOfficial: false, sourceNote: "Community practice question (demo seed) — not an official NEC examination question.", createdBy: admin.id }).returning();
    await db.insert(s.necOptions).values(q.opts.map(([label, ok], i) => ({ questionId: row.id, label: String(label), isCorrect: Boolean(ok), sortOrder: i })));
  }

  /* Demo content — explicitly flagged is_demo */
  const dsa = subjectIds[`be-computer-3-${slugify("Data Structures & Algorithms")}`];
  const som = subjectIds[`be-civil-2-${slugify("Strength of Materials")}`];
  const lectureCat = cats.find((c) => c.slug === "lecture-notes")!;
  const formulaCat = cats.find((c) => c.slug === "formula-sheets")!;

  await db.insert(s.resources).values([
    { title: "[DEMO] Data Structures — Linked Lists & Stacks (sample notes)", slug: "demo-dsa-linked-lists", description: "Demonstration record created by the seed script to show how resources appear. No file attached; replace with real, verified notes.", universityId: mu.id, branchId: computer.id, programId: programs[1].id, semesterId: semMap[programs[1].id][3], subjectId: dsa, categoryId: lectureCat.id, uploadedBy: admin.id, status: "approved", isPublished: true, isFeatured: true, isDemo: true, tags: ["demo", "dsa"], fileFormat: "pdf" },
    { title: "[DEMO] Strength of Materials — Formula Sheet (sample)", slug: "demo-som-formula-sheet", description: "Demonstration record (demo data). Replace with a verified formula sheet.", universityId: mu.id, branchId: civil.id, programId: programs[0].id, semesterId: semMap[programs[0].id][2], subjectId: som, categoryId: formulaCat.id, uploadedBy: admin.id, status: "approved", isPublished: true, isDemo: true, tags: ["demo", "som"], fileFormat: "pdf" },
  ]);

  await db.insert(s.pastQuestions).values({ title: "[DEMO] Data Structures & Algorithms — sample past question record", universityId: mu.id, branchId: computer.id, programId: programs[1].id, semesterId: semMap[programs[1].id][3], subjectId: dsa, examYear: 2023, examType: "regular", uploadedBy: admin.id, status: "approved", isPublished: true, isDemo: true, totalMarks: 80, durationMinutes: 180 });

  const [course] = await db.insert(s.courses).values({ title: "[DEMO] Getting started with C programming", slug: "demo-c-programming", description: "Demo course illustrating the course → section → lesson structure. Lessons contain short original text only.", instructorId: admin.id, instructorName: "Note Of MU Team", universityId: mu.id, branchId: computer.id, difficulty: "beginner", isPublished: true, isFeatured: true, isDemo: true, durationMinutes: 45 }).returning();
  const [sec] = await db.insert(s.courseSections).values({ courseId: course.id, title: "Section 1 — Basics", sortOrder: 0 }).returning();
  await db.insert(s.courseLessons).values([
    { sectionId: sec.id, title: "Why learn C first?", lessonType: "text", sortOrder: 0, durationMinutes: 10, contentMarkdown: "## Why C?\n\nC gives you a close-to-the-metal understanding of memory, pointers and how programs actually run — foundations you will reuse in every later subject (DSA, OS, embedded systems).\n\n**Learning goals**\n- Compile and run a program\n- Understand variables and types\n- Write your first loop" },
    { sectionId: sec.id, title: "Your first program", lessonType: "text", sortOrder: 1, durationMinutes: 15, contentMarkdown: "```c\n#include <stdio.h>\n\nint main(void) {\n    printf(\"Hello, MU!\\n\");\n    return 0;\n}\n```\n\nCompile with `gcc hello.c -o hello` and run `./hello`." },
  ]);

  await db.insert(s.notices).values({ title: "[DEMO] Sample notice — how announcements appear on Note Of MU", slug: "demo-sample-notice", description: "This is demonstration content created by the seed script. It is NOT an official university notice. Administrators should publish real notices with the official source URL.", universityId: mu.id, category: "general", priority: "normal", isPublished: true, isDemo: true, createdBy: admin.id, sourceUrl: "https://www.mu.edu.np" });

  const forumCats = await db.select().from(s.forumCategories);
  await db.insert(s.forumPosts).values({ categoryId: forumCats.find((c) => c.slug === "programming")!.id, authorId: demoStudent.id, title: "[DEMO] How do you remember the difference between stack and heap memory?", body: "Demo post from the seed script. I keep mixing up what lives on the stack vs the heap in C. Any mental models that helped you?", isQuestion: true });

  await db.insert(s.siteSettings).values([
    { key: "site", value: { name: "Note Of MU", tagline: "Engineering Learning Hub", contactEmail: "", communityGuidelines: "Be respectful. No plagiarism. Credit sources. No spam or exam malpractice." } },
    { key: "uploads", value: { maxMb: 25, allowed: ["pdf", "png", "jpg", "docx", "pptx"] } },
  ]);

  console.log(`Seed complete.\nAdmin: ${adminEmail} / ${adminPassword}\nDemo student: student@noteofmu.local / Student123!`);
  void eq;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => pool.end());
