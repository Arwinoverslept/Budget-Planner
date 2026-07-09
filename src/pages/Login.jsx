import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Input, Icon } from '@/components/ui'
import { useAuthStore } from '@/store'

/**
 * Login / Signup screen. Talks to Supabase Auth via the auth store and
 * redirects to the dashboard once a session exists.
 *
 * With email confirmation ON, sign-up returns no session — we then show a
 * "check your inbox" panel with a resend option instead of logging in. The
 * same panel appears if sign-in fails with "email not confirmed".
 */
export default function Login() {
  const user = useAuthStore((s) => s.user)
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const resendConfirmation = useAuthStore((s) => s.resendConfirmation)

  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pendingEmail, setPendingEmail] = useState('') // set => show confirm panel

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
        // Unconfirmed accounts can't sign in yet — offer to resend.
        if (/not confirmed|confirm/i.test(err.message)) {
          setPendingEmail(email.trim())
        } else {
          setError(err.message)
        }
      } else if (isSignup && !data.session) {
        // Confirmation required: no session yet.
        setPendingEmail(email.trim())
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

  const handleResend = async () => {
    setBusy(true)
    try {
      const { error: err } = await resendConfirmation(pendingEmail)
      if (err) toast.error(err.message)
      else toast.success('Confirmation email sent again.')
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
          {pendingEmail ? (
            /* ---- Confirmation-pending panel ---- */
            <div className="text-center">
              <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-300 mb-3">
                <Icon name="Info" size={28} />
              </span>
              <h2 className="text-lg font-semibold mb-1">Confirm your email</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                We sent a confirmation link to <span className="font-medium text-slate-700 dark:text-slate-200">{pendingEmail}</span>.
                Click it, then come back and sign in.
              </p>
              <Button variant="outline" fullWidth icon="Upload" loading={busy} onClick={handleResend}>
                Resend email
              </Button>
              <button
                onClick={() => {
                  setPendingEmail('')
                  setMode('signin')
                  setPassword('')
                }}
                className="text-sm text-brand-600 dark:text-brand-300 font-medium hover:underline mt-4"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            /* ---- Sign in / Sign up form ---- */
            <>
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
                    // Clear the form when switching modes so credentials don't carry over.
                    setEmail('')
                    setPassword('')
                    setError('')
                  }}
                  className="text-brand-600 dark:text-brand-300 font-medium hover:underline"
                >
                  {isSignup ? 'Sign in' : 'Sign up'}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
