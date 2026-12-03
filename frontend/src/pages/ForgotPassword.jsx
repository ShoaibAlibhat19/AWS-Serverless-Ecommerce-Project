import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import {
  forgotPassword,
  changeForgottenPassword,
} from '../services/auth'

export default function ForgotPassword() {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)


  // Request password reset OTP
  const handleSendCode = async (e) => {

    e.preventDefault()
    setLoading(true)

    try {

      await forgotPassword(email)

      toast.success('Password reset code requested')
      setStep(2)

    } catch (error) {

      toast.error(error.message || 'Unable to send code')

    } finally {

      setLoading(false)

    }
  }


  // Reset password
  const handleResetPassword = async (e) => {

    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {

      await changeForgottenPassword(email, code, password)

      toast.success('Password reset successfully')
      navigate('/login')

    } catch (error) {

      toast.error(error.message || 'Password reset failed')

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

        <h1 className="text-4xl font-bold mb-4">
          Reset Password.
        </h1>

        <p className="text-zinc-400 mb-10">

          {step === 1
            ? 'Enter your email to receive a verification code.'
            : 'Enter your verification code and new password.'}

        </p>


        {step === 1 ? (

          <form onSubmit={handleSendCode} className="space-y-6">

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="email"
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-4 font-bold hover:bg-zinc-300 transition disabled:opacity-50"
            >
              {loading ? 'SENDING...' : 'SEND VERIFICATION CODE'}
            </button>

          </form>

        ) : (

          <form onSubmit={handleResetPassword} className="space-y-6">

            <p className="text-sm text-zinc-400">
              Resetting password for {email}
            </p>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Verification code"
              minLength={6}
              maxLength={6}
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              required
              className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-4 font-bold hover:bg-zinc-300 transition disabled:opacity-50"
            >
              {loading ? 'RESETTING...' : 'RESET PASSWORD'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => setStep(1)}
              className="w-full text-sm text-zinc-400 hover:text-white"
            >
              Request another code
            </button>

          </form>

        )}

        <Link
          to="/login"
          className="block text-center text-zinc-400 hover:text-white mt-8"
        >
          Back to Login
        </Link>

      </div>

    </section>
  )
}