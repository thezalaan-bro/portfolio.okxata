import { BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-20">
      <div className="container-app py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-xl mb-3">
              <BookOpen className="w-6 h-6" />
              NOTE OF MU
            </div>
            <p className="text-slate-300 text-sm max-w-md">
              Engineering Learning Hub for Mid-West University students.
              Access notes, past questions, syllabus and academic notices in one place.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link to="/notes" className="hover:text-white">Study Materials</Link></li>
              <li><Link to="/past-questions" className="hover:text-white">Past Questions</Link></li>
              <li><Link to="/syllabus" className="hover:text-white">Syllabus</Link></li>
              <li><Link to="/notices" className="hover:text-white">Notices</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Account</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link to="/login" className="hover:text-white">Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Register</Link></li>
              <li><Link to="/about" className="hover:text-white">About</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-10 pt-6 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} NOTE OF MU · Engineering Learning Hub · Mid-West University
        </div>
      </div>
    </footer>
  )
}