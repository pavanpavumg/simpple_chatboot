import { useState } from 'react'
import { useSignInEmailPassword, useSignUpEmailPassword } from '@nhost/react'
import { useNavigate } from 'react-router-dom'

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const { signInEmailPassword, isLoading: signInLoading, error: signInError } = useSignInEmailPassword()
  const { signUpEmailPassword, isLoading: signUpLoading, error: signUpError } = useSignUpEmailPassword()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Demo mode - allow any email/password combination
    const isDemoMode = import.meta.env.VITE_NHOST_SUBDOMAIN === 'your-nhost-subdomain'
    
    if (isDemoMode) {
      // Simulate authentication delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      navigate('/chat')
      return
    }
    
    if (isSignUp) {
      const { error } = await signUpEmailPassword(email, password)
      if (!error) {
        navigate('/chat')
      }
    } else {
      const { error } = await signInEmailPassword(email, password)
      if (!error) {
        navigate('/chat')
      }
    }
  }

  const isLoading = signInLoading || signUpLoading
  const error = signInError || signUpError

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isSignUp ? 'Sign Up' : 'Sign In'}</h2>
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
          </div>
          
          {error && <div className="error">{error.message}</div>}
          
          <button type="submit" disabled={isLoading} className="submit-btn">
            {isLoading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
        </form>
        
        <div className="auth-switch">
          <button 
            type="button" 
            onClick={() => setIsSignUp(!isSignUp)}
            className="switch-btn"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Auth

/*    /index.html   200 */
