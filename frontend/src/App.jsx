import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import UploadPage from './pages/UploadPage'
import MeetingsListPage from './pages/MeetingsListPage'
import MeetingDetailPage from './pages/MeetingDetailPage'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<MeetingsListPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/meetings/:id" element={<MeetingDetailPage />} />
      </Routes>
    </Layout>
  )
}

export default App

