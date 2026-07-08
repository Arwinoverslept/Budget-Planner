import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Icon } from '@/components/ui'
import { useAuthStore } from '@/store'

/**
 * Login / Signup screen. Toggles between the two modes and talks to Supabase
 * Auth via the auth store. Redirects to the dashboard once a session exists
 * (handled here + by RequireAuth).
 */
export default function Login() {
  const user = useAuthStore((s) => s.user)
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)

  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Already logged in? Bounce to the app.
  if (user) return <Navigate to="/" replace />

  const isSignup = mode === 'signup'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Email and password are required.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')

    setBusy(true)
    try {
      const { data, error: err } = isSignup
        ? await signUp(email.trim(), password)
        : await signIn(email.trim(), password)

      if (err) {
        setError(err.message)
      } else if (isSignup && !data.session) {
        // Email confirmation is on — no session yet.
        toast.success('Account created! Check your email to confirm, then sign in.')
        setMode('signin')
      } else {
        toast.success(isSignup ? 'Welcome!' : 'Welcome back!')
        // Session propagates via onAuthStateChange; redirect happens above.
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="grid place-items-center w-11 h-11 rounded-xl bg-brand-600 text-white">
            <Icon name="Wallet" size={22} />
          </span>
          <div>
            <h1 className="font-semibold leading-tight">Budget Planner</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Personal expense tracker</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card p-6">
          <h2 className="text-lg font-semibold mb-1">{isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            {isSignup ? 'Start tracking your expenses in the cloud.' : 'Sign in to your account.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon="Info"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              error={error}
              required
            />
            <Button type="submit" fullWidth loading={busy} icon={isSignup ? 'Plus' : 'Check'}>
              {isSignup ? 'Sign Up' : 'Sign In'}
            </Button>
          </form>

          <p className="text-sm text-center text-slate-500 dark:text-slate-400 mt-5">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setMode(isSignup ? 'signin' : 'signup')
                setError('')
              }}
              className="text-brand-600 dark:text-brand-300 font-medium hover:underline"
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
