import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Link } from 'react-router-dom'

export default function Materials() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [branch, setBranch] = useState('civil')
  const [curriculum, setCurriculum] = useState('new')
  const [semester, setSemester] = useState('1')
  const [subject, setSubject] = useState('')
  const [category, setCategory] = useState('Lecture Notes')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    if (!file) {
      setError('Please select a PDF file')
      setLoading(false)
      return
    }

    try {
      // 1. Upload file to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `${branch}/${curriculum}/semester-${semester}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('study-materials')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // 2. Save record in database
      const { error: dbError } = await supabase.from('resources').insert({
        title,
        description,
        file_name: file.name,
        storage_path: filePath,
        file_type: file.type,
        file_size: file.size,
        is_published: true,
        tags: [branch, curriculum, `semester-${semester}`, subject, category]
      })

      if (dbError) {
        throw dbError
      }

      setMessage('Material uploaded and published successfully!')
      
      // Reset form
      setTitle('')
      setDescription('')
      setSubject('')
      setFile(null)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Upload failed. Please try again.')
    }

    setLoading(false)
  }

  return (
    <div className="container-app py-10">
      <div className="mb-6">
        <Link to="/admin" className="text-primary text-sm hover:underline">
          ← Back to Admin Dashboard
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-navy mb-2">Upload Study Material</h1>
      <p className="text-secondary-text mb-8">
        Upload notes, assignments, or resources and publish them immediately
      </p>

      <div className="max-w-2xl bg-white border border-border rounded-xl p-8">
        {message && (
          <div className="mb-6 p-4 bg-green-50 text-success rounded-lg text-sm">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-error rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Example: Engineering Mechanics Chapter 1 Notes"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Short description of the material"
            />
          </div>

          {/* Branch + Curriculum */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Branch *</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5"
              >
                <option value="civil">Civil Engineering</option>
                <option value="computer">Computer Engineering</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Curriculum *</label>
              <select
                value={curriculum}
                onChange={(e) => setCurriculum(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5"
              >
                <option value="new">New Syllabus</option>
                <option value="old">Old Syllabus</option>
              </select>
            </div>
          </div>

          {/* Semester + Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Semester *</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5"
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

            <div>
              <label className="block text-sm font-medium mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Example: Engineering Mechanics"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5"
            >
              <option>Lecture Notes</option>
              <option>Handwritten Notes</option>
              <option>PDF Notes</option>
              <option>Assignments</option>
              <option>Lab Reports</option>
              <option>Formula Sheets</option>
              <option>Reference Materials</option>
              <option>Other</option>
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-1">PDF File *</label>
            <input
              type="file"
              accept=".pdf"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full border border-border rounded-lg px-3 py-2"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? 'Uploading...' : 'Upload & Publish'}
          </button>
        </form>
      </div>
    </div>
  )
}