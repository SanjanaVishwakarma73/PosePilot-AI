import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/common/AppLayout'
import { PoseLibraryProvider } from './context/PoseLibraryContext'
import { AboutPage } from './pages/AboutPage'
import { AIStudioPage } from './pages/AIStudioPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExplorePosesPage } from './pages/ExplorePosesPage'
import { HomePage } from './pages/HomePage'

function App() {
  return (
    <PoseLibraryProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/studio" element={<AIStudioPage />} />
            <Route path="/explore" element={<ExplorePosesPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </PoseLibraryProvider>
  )
}

export default App
