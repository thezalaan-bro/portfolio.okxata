import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Notes from './pages/Notes'
import PastQuestions from './pages/PastQuestions'
import Admin from './pages/Admin'
import Materials from './pages/admin/Materials'

function App() {
  return (
    <BrowserRouter basename="/mu">
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/past-questions" element={<PastQuestions />} />
          <Route path="/syllabus" element={<div className="container-app py-12">Syllabus page coming soon</div>} />
          <Route path="/notices" element={<div className="container-app py-12">Notices page coming soon</div>} />
          <Route path="/about" element={<div className="container-app py-12">About page coming soon</div>} />
          <Route path="/dashboard" element={<div className="container-app py-12">Student Dashboard coming soon</div>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/materials" element={<Materials />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App