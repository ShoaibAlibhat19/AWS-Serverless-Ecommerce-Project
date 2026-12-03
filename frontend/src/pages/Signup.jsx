import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { registerUser } from '../services/auth'

export default function Signup() {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e) => {

    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {

      const result = await registerUser(email, password)

      if (result.isSignUpComplete) {

        toast.success('Account created successfully')
        navigate('/login')

      } else if (result.nextStep?.signUpStep === 'CONFIRM_SIGN_UP') {

        toast.success('Verification code sent to your email')

        navigate('/verify-email', {
          state: { email },
        })

      } else {

        toast.error('Additional registration steps required')

      }

    } catch (error) {

      toast.error(error.message || 'Registration failed')

    } finally {

      setLoading(false)

    }
  }

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-6 py-16">

      <div className="w-full max-w-md">

        <p className="text-zinc-500 text-xs tracking-[0.3em] mb-4">
          THE BLACK STORE
        </p>

        <h1 className="text-4xl font-bold mb-3">
          Join the Black.
        </h1>

        <p className="text-zinc-400 mb-10">
          Create your account and explore endless choices.
        </p>

        <form onSubmit={handleSignup} className="space-y-6">

          <div>

            <label className="block text-sm mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

          </div>

          <div>

            <label className="block text-sm mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

            <p className="text-xs text-zinc-500 mt-2">
              Use at least 8 characters with uppercase, lowercase,
              numbers and special characters.
            </p>

          </div>

          <div>

            <label className="block text-sm mb-2">
              Confirm Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-4 font-bold tracking-wider hover:bg-zinc-300 transition disabled:opacity-50"
          >
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>

        </form>

        <p className="text-center text-zinc-400 mt-8">

          Already have an account?{' '}

          <Link to="/login" className="text-white underline">
            Sign in
          </Link>

        </p>

      </div>

    </section>
  )
}