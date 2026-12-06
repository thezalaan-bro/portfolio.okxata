import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  return (
    <BrowserRouter basename="/mu">
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* Placeholder routes – we will build these next */}
          <Route path="/notes" element={<div className="container-app py-12">Notes page coming soon</div>} />
          <Route path="/past-questions" element={<div className="container-app py-12">Past Questions coming soon</div>} />
          <Route path="/syllabus" element={<div className="container-app py-12">Syllabus coming soon</div>} />
          <Route path="/notices" element={<div className="container-app py-12">Notices coming soon</div>} />
          <Route path="/about" element={<div className="container-app py-12">About page coming soon</div>} />
          <Route path="/dashboard" element={<div className="container-app py-12">Student Dashboard coming soon</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App