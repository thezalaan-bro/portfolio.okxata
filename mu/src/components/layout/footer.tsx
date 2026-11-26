import Link from "next/link";
import { Logo } from "./logo";

const cols = [
  { title: "Learn", links: [["Notes", "/notes"], ["Past Questions", "/past-questions"], ["Courses", "/courses"], ["NEC Preparation", "/nec"]] },
  { title: "Tools", links: [["AI Tutor", "/ai-tutor"], ["GPA Calculator", "/academic-tools"], ["Quiz Generator", "/academic-tools/quiz"], ["Notes Summarizer", "/academic-tools/summarizer"]] },
  { title: "Platform", links: [["Universities", "/universities"], ["Notices", "/notices"], ["Community", "/community"], ["Contribute", "/dashboard/contribute"]] },
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] mt-20 pb-20 sm:pb-0">
      <div className="container-x py-12 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 text-sm muted max-w-sm">A centralized learning hub for engineering students of Mid-West University and other Nepalese universities. Notes, past questions, courses, tools and community — in one place.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-semibold mb-3">{c.title}</h4>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-sm muted hover:text-primary">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="container-x py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs muted">
          <p>© {new Date().getFullYear()} Note Of MU. Independent student platform — not an official university website.</p>
          <p>Content is contributed by students and verified by moderators. Always confirm official information with your university.</p>
        </div>
      </div>
    </footer>
  );
}
