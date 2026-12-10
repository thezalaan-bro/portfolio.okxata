import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Notes() {
  const [branch, setBranch] = useState('civil')
  const [curriculum, setCurriculum] = useState('new')
  const [semester, setSemester] = useState('1')

  return (
    <div className="container-app py-10">
      <h1 className="text-3xl font-bold text-navy mb-2">Study Materials</h1>
      <p className="text-secondary-text mb-8">
        Browse notes by branch, curriculum and semester
      </p>

      {/* Filters */}
      <div className="bg-white border border-border rounded-xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Branch */}
          <div>
            <label className="block text-sm font-medium mb-1">Branch</label>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2"
            >
              <option value="civil">Civil Engineering</option>
              <option value="computer">Computer Engineering</option>
            </select>
          </div>

          {/* Curriculum */}
          <div>
            <label className="block text-sm font-medium mb-1">Curriculum</label>
            <select
              value={curriculum}
              onChange={(e) => setCurriculum(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2"
            >
              <option value="new">New Syllabus</option>
              <option value="old">Old Syllabus</option>
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-medium mb-1">Semester</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2"
            >
              <option value="1">First Semester</option>
              <option value="2">Second Semester</option>
              <option value="3">Third Semester</option>
              <option value="4">Fourth Semester</option>
              <option value="5">Fifth Semester</option>
              <option value="6">Sixth Semester</option>
              <option value="7">Seventh Semester</option>
              <option value="8">Eighth Semester</option>
            </select>
          </div>
        </div>
      </div>

      {/* Empty State (for now) */}
      <div className="bg-white border border-border rounded-xl p-12 text-center">
        <h3 className="text-lg font-semibold text-navy mb-2">No materials yet</h3>
        <p className="text-secondary-text text-sm mb-4">
          Study materials for the selected filters will appear here once the admin uploads them.
        </p>
        <p className="text-sm text-secondary-text">
          Selected: <strong>{branch === 'civil' ? 'Civil' : 'Computer'}</strong> → 
          <strong> {curriculum === 'new' ? 'New' : 'Old'} Syllabus</strong> → 
          <strong> Semester {semester}</strong>
        </p>
      </div>
    </div>
  )
}