type Props = { children: React.ReactNode }

const required = {
  subdomain: import.meta.env.VITE_NHOST_SUBDOMAIN as string | undefined,
  region: import.meta.env.VITE_NHOST_REGION as string | undefined,
}

const isMissing =
  !required.subdomain || required.subdomain.startsWith('your-') ||
  !required.region || required.region.startsWith('your-')

// For demo purposes, allow the app to run with placeholder values
const isDemoMode = required.subdomain === 'your-nhost-subdomain' && required.region === 'your-nhost-region'

export default function ConfigGate({ children }: Props) {
  if (!isMissing) return <>{children}</>
  
  // Allow demo mode to run the app
  if (isDemoMode) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#fff',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: 720, textAlign: 'center' }}>
          <h2 style={{ marginBottom: 16 }}>Demo Mode</h2>
          <p style={{ marginBottom: 16 }}>
            Running in demo mode. The app will work with mock data.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              background: '#667eea',
              color: 'white',
              padding: '0.75rem 1.5rem',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Continue to Demo
          </button>
          <div style={{ marginTop: 24 }}>
            {children}
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#fff',
      padding: '2rem',
    }}>
      <div style={{ maxWidth: 720 }}>
        <h2 style={{ marginBottom: 16 }}>Setup required</h2>
        <p style={{ marginBottom: 8 }}>Set your Nhost environment variables, then reload:</p>
        <pre style={{ background: '#f6f8fa', padding: 12, borderRadius: 8 }}>
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=your-region
        </pre>
        <p style={{ marginTop: 12 }}>
          Update <code>.env.local</code> or your VS Code launch env, then restart the dev server.
        </p>
      </div>
    </div>
  )
}