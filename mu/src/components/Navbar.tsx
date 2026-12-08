import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import logo from '../assets/logo.jpg'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-white'
        : 'text-main-text hover:bg-light-blue'
    }`

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50">
      <div className="container-app">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-navy text-lg">
            <img 
              src={logo} 
              alt="NOTE OF MU Logo" 
              className="h-10 w-auto object-contain"
            />
            <span className="hidden sm:inline">NOTE OF MU</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/notes" className={linkClass}>Notes</NavLink>
            <NavLink to="/past-questions" className={linkClass}>Past Questions</NavLink>
            <NavLink to="/syllabus" className={linkClass}>Syllabus</NavLink>
            <NavLink to="/notices" className={linkClass}>Notices</NavLink>
            <NavLink to="/about" className={linkClass}>About</NavLink>
          </nav>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-main-text hover:text-primary"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-primary text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 space-y-1">
            <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>Home</NavLink>
            <NavLink to="/notes" className={linkClass} onClick={() => setOpen(false)}>Notes</NavLink>
            <NavLink to="/past-questions" className={linkClass} onClick={() => setOpen(false)}>Past Questions</NavLink>
            <NavLink to="/syllabus" className={linkClass} onClick={() => setOpen(false)}>Syllabus</NavLink>
            <NavLink to="/notices" className={linkClass} onClick={() => setOpen(false)}>Notices</NavLink>
            <NavLink to="/about" className={linkClass} onClick={() => setOpen(false)}>About</NavLink>
            <div className="pt-3 flex gap-3">
              <Link to="/login" className="text-sm font-medium" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" className="bg-primary text-white text-sm px-4 py-2 rounded-lg" onClick={() => setOpen(false)}>
                Get Started
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}