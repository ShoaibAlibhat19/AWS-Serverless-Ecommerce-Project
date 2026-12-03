import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'

export default function Login() {

  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {

    e.preventDefault()
    setLoading(true)

    try {

      const result = await login(email, password)

      if (result.isSignedIn) {
        toast.success('Welcome to The Black Store')
        navigate('/shop')
      } else if (result.nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
        navigate('/verify-email', {
          state: { email },
        })
      } else {
        toast.error('Additional authentication is required')
      }

    } catch (error) {

      toast.error(error.message || 'Login failed')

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
          Welcome Back.
        </h1>

        <p className="text-zinc-400 mb-10">
          Sign in to continue exploring.
        </p>

        <form onSubmit={handleLogin} className="space-y-6">

          {/* Email */}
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

          {/* Password */}
          <div>

            <label className="block text-sm mb-2">
              Password
            </label>

            <div className="relative">

              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 pr-12 focus:outline-none focus:border-white"
              />

              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-4 text-zinc-400"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>

            </div>

          </div>

          <div className="text-right">

            <Link
              to="/forgot-password"
              className="text-sm text-zinc-400 hover:text-white"
            >
              Forgot password?
            </Link>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-4 font-bold tracking-wider hover:bg-zinc-300 transition disabled:opacity-50"
          >
            {loading ? 'SIGNING IN...' : 'SIGN IN'}
          </button>

        </form>

        <p className="text-center text-zinc-400 mt-8">

          New to The Black Store?{' '}

          <Link to="/signup" className="text-white underline">
            Create account
          </Link>

        </p>

      </div>

    </section>
  )
}