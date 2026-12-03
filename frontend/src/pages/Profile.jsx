import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, ShoppingBag, Package, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../hooks/useAuth'
import { getUserProfile } from '../services/auth'

export default function Profile() {

  const navigate = useNavigate()
  const { logout } = useAuth()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState(null)


  // Retrieve Cognito customer information
  useEffect(() => {

    const loadProfile = async () => {

      try {

        const data = await getUserProfile()
        setProfile(data)

      } catch (error) {

        setError(error.message || 'Unable to load profile')

      } finally {

        setLoading(false)

      }
    }

    loadProfile()

  }, [])


  // Logout customer
  const handleLogout = async () => {

    setLoggingOut(true)

    try {

      await logout()

      toast.success('Logged out successfully')
      navigate('/login', { replace: true })

    } catch (error) {

      toast.error(error.message || 'Logout failed')

    } finally {

      setLoggingOut(false)

    }
  }


  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-zinc-400">
        Loading your profile...
      </div>
    )
  }


  return (
    <section className="max-w-5xl mx-auto px-6 py-20">

      <p className="text-zinc-500 tracking-[0.3em] text-xs mb-4">
        YOUR ACCOUNT
      </p>

      <h1 className="text-5xl font-bold mb-12">
        My Profile.
      </h1>


      {/* Customer Information */}
      <div className="bg-zinc-950 border border-zinc-800 p-8">

        <div className="flex items-center gap-6 mb-10">

          <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center">

            <User size={36} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Black Store Member
            </h2>

            <p className="text-zinc-400 mt-2">
              Customer Account
            </p>

          </div>

        </div>

        {error ? (

          <p className="text-red-400">{error}</p>

        ) : (

          <div className="space-y-6">

            <div>

              <p className="text-sm text-zinc-500">
                EMAIL ADDRESS
              </p>

              <p className="mt-2 break-all">
                {profile?.email || 'Unavailable'}
              </p>

            </div>

            <div>

              <p className="text-sm text-zinc-500">
                EMAIL VERIFICATION
              </p>

              <p className="mt-2">
                {profile?.email_verified === 'true'
                  ? 'Verified'
                  : 'Not verified'}
              </p>

            </div>

          </div>

        )}

      </div>


      {/* Account Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

        <Link
          to="/cart"
          className="border border-zinc-800 bg-zinc-950 p-8 hover:border-white transition"
        >

          <ShoppingBag size={28} />

          <h3 className="text-xl font-semibold mt-5">
            Shopping Cart
          </h3>

          <p className="text-zinc-400 text-sm mt-2">
            View your selected products.
          </p>

        </Link>

        <Link
          to="/orders"
          className="border border-zinc-800 bg-zinc-950 p-8 hover:border-white transition"
        >

          <Package size={28} />

          <h3 className="text-xl font-semibold mt-5">
            My Orders
          </h3>

          <p className="text-zinc-400 text-sm mt-2">
            View your order history.
          </p>

        </Link>

      </div>


      {/* Logout */}
      <button
        onClick={handleLogout}
        disabled={loggingOut}
        className="mt-10 flex items-center gap-3 border border-zinc-700 px-8 py-4 hover:bg-white hover:text-black transition disabled:opacity-50"
      >

        <LogOut size={20} />

        {loggingOut ? 'LOGGING OUT...' : 'LOGOUT'}

      </button>

    </section>
  )
}