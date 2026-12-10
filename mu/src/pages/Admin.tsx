import { Link } from 'react-router-dom'

export default function Admin() {
  return (
    <div className="container-app py-10">
      <h1 className="text-3xl font-bold text-navy mb-2">Admin Dashboard</h1>
      <p className="text-secondary-text mb-8">
        Manage study materials, past questions, syllabus and notices
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AdminCard
          title="Study Materials"
          description="Upload and manage notes, assignments, and resources"
          to="/admin/materials"
        />
        <AdminCard
          title="Past Questions"
          description="Upload previous year question papers"
          to="/admin/questions"
        />
        <AdminCard
          title="Syllabus"
          description="Upload Old and New syllabus documents"
          to="/admin/syllabus"
        />
        <AdminCard
          title="Notices"
          description="Publish examination routines and announcements"
          to="/admin/notices"
        />
        <AdminCard
          title="Subjects & Curriculum"
          description="Manage semesters, subjects and curriculum versions"
          to="/admin/curriculum"
        />
        <AdminCard
          title="Students"
          description="View registered students"
          to="/admin/students"
        />
      </div>
    </div>
  )
}

function AdminCard({
  title,
  description,
  to,
}: {
  title: string
  description: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="bg-white border border-border rounded-xl p-6 hover:shadow-md transition block"
    >
      <h3 className="font-semibold text-navy text-lg mb-2">{title}</h3>
      <p className="text-sm text-secondary-text">{description}</p>
    </Link>
  )
}