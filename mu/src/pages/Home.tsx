import { Link } from 'react-router-dom'
import { BookOpen, FileText, GraduationCap, Bell, ArrowRight } from 'lucide-react'
import logo from '../assets/logo.jpg'

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-light-blue to-background py-16 md:py-24">
        <div className="container-app text-center">
          <img 
            src={logo} 
            alt="NOTE OF MU" 
            className="h-20 mx-auto mb-6 object-contain"
          />
          <h1 className="text-3xl md:text-5xl font-bold text-navy mb-4">
            Your Complete Engineering Learning Hub
          </h1>
          <p className="text-lg text-secondary-text max-w-2xl mx-auto mb-8">
            Access engineering notes, previous year questions, syllabus, academic notices
            and study materials — all in one place for Mid-West University.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/notes"
              className="inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Explore Study Materials
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/past-questions"
              className="inline-flex items-center justify-center gap-2 bg-white text-navy border border-border px-6 py-3 rounded-lg font-medium hover:bg-light-blue transition"
            >
              Browse Past Questions
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="container-app">
          <h2 className="text-2xl font-bold text-navy text-center mb-10">
            Everything you need for your engineering studies
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<BookOpen className="w-6 h-6 text-primary" />}
              title="Study Materials"
              description="Lecture notes, handwritten notes, assignments and reference materials organized by subject."
              to="/notes"
            />
            <FeatureCard
              icon={<FileText className="w-6 h-6 text-primary" />}
              title="Past Questions"
              description="Previous year questions with Old & New Syllabus support."
              to="/past-questions"
            />
            <FeatureCard
              icon={<GraduationCap className="w-6 h-6 text-primary" />}
              title="Syllabus"
              description="Old and New curriculum documents for Civil and Computer Engineering."
              to="/syllabus"
            />
            <FeatureCard
              icon={<Bell className="w-6 h-6 text-primary" />}
              title="Notices"
              description="Examination routines, results and important academic announcements."
              to="/notices"
            />
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="py-12 bg-white border-y border-border">
        <div className="container-app">
          <h2 className="text-2xl font-bold text-navy text-center mb-8">
            Engineering Branches
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <BranchCard 
              title="Civil Engineering" 
              description="Old Syllabus + New Syllabus" 
            />
            <BranchCard 
              title="Computer Engineering" 
              description="Old Syllabus + New Syllabus" 
            />
          </div>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  to,
}: {
  icon: React.ReactNode
  title: string
  description: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="bg-white border border-border rounded-xl p-6 hover:shadow-md transition group"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="font-semibold text-navy mb-2 group-hover:text-primary transition">
        {title}
      </h3>
      <p className="text-sm text-secondary-text">{description}</p>
    </Link>
  )
}

function BranchCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-light-blue border border-border rounded-xl p-6 text-center">
      <h3 className="font-semibold text-navy text-lg mb-1">{title}</h3>
      <p className="text-sm text-secondary-text">{description}</p>
    </div>
  )
}