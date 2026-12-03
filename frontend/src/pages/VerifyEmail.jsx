import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { verifyEmail, resendOTP } from '../services/auth'

export default function VerifyEmail() {

  const location = useLocation()
  const navigate = useNavigate()

  const [email, setEmail] = useState(location.state?.email || '')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const handleVerification = async (e) => {

    e.preventDefault()
    setLoading(true)

    try {

      const result = await verifyEmail(email, code)

      if (result.isSignUpComplete) {
        toast.success('Email verified successfully')
        navigate('/login')
      } else {
        toast.error('Additional verification required')
      }

    } catch (error) {

      toast.error(error.message || 'Verification failed')

    } finally {

      setLoading(false)

    }
  }

  const handleResend = async () => {

    if (!email) {
      toast.error('Enter your email address')
      return
    }

    setResending(true)

    try {

      await resendOTP(email)
      toast.success('New verification code sent')

    } catch (error) {

      toast.error(error.message || 'Unable to resend code')

    } finally {

      setResending(false)

    }
  }

  return (
    <section className="min-h-[80vh] flex items-center justify-center px-6 py-16">

      <div className="w-full max-w-md text-center">

        <Mail size={48} className="mx-auto mb-6 text-zinc-400" />

        <h1 className="text-4xl font-bold mb-4">
          Verify Your Email.
        </h1>

        <p className="text-zinc-400 mb-8">
          Enter the verification code sent to your email address.
        </p>

        <form onSubmit={handleVerification} className="space-y-6">

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
            className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 focus:outline-none focus:border-white"
          />

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            maxLength={6}
            minLength={6}
            placeholder="000000"
            required
            className="w-full bg-zinc-950 border border-zinc-700 px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-4 font-bold tracking-wider hover:bg-zinc-300 transition disabled:opacity-50"
          >
            {loading ? 'VERIFYING...' : 'VERIFY EMAIL'}
          </button>

        </form>

        <p className="text-zinc-400 mt-8">

          Didn't receive the code?{' '}

          <button
            onClick={handleResend}
            disabled={resending || loading}
            className="text-white underline disabled:opacity-50"
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>

        </p>

      </div>

    </section>
  )
}