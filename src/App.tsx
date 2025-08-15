import { useAuthenticationStatus } from '@nhost/react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Auth from './components/Auth'
import Chat from './components/Chat'
import Loading from './components/Loading'
import ConfigGate from './components/ConfigGate'


function App() {
  const { isAuthenticated, isLoading } = useAuthenticationStatus()

  if (isLoading) {
    return <Loading />
  }

  return (
    <ConfigGate>
      <Router>
        <div className="app">
          <Routes>
            <Route 
              path="/auth" 
              element={isAuthenticated ? <Navigate to="/chat" /> : <Auth />} 
            />
            <Route 
              path="/chat" 
              element={isAuthenticated ? <Chat /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/" 
              element={<Navigate to={isAuthenticated ? "/chat" : "/auth"} />} 
            />
          </Routes>
        </div>
      </Router>
    </ConfigGate>
  )
}

export default App 