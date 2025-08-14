import { useAuthenticationStatus } from '@nhost/react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Auth from './components/Auth'
import Chat from './components/Chat'
import Loading from './components/Loading'
import ConfigGate from './components/ConfigGate'

function App() {
  const { isAuthenticated, isLoading } = useAuthenticationStatus()
  
  // Demo mode - always show as authenticated
  const isDemoMode = import.meta.env.VITE_NHOST_SUBDOMAIN === 'your-nhost-subdomain'
  const demoIsAuthenticated = isDemoMode ? true : isAuthenticated

  if (isLoading && !isDemoMode) {
    return <Loading />
  }

  return (
    <ConfigGate>
      <Router>
        <div className="app">
          <Routes>
            <Route 
              path="/auth" 
              element={demoIsAuthenticated ? <Navigate to="/chat" /> : <Auth />} 
            />
            <Route 
              path="/chat" 
              element={demoIsAuthenticated ? <Chat /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/" 
              element={<Navigate to={demoIsAuthenticated ? "/chat" : "/auth"} />} 
            />
          </Routes>
        </div>
      </Router>
    </ConfigGate>
  )
}

export default App 