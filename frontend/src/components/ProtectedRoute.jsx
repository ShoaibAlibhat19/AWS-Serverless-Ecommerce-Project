import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children }) {

  const { isAuthenticated, loading } = useAuth()

  if (loading) {

    return (
      <div className="min-h-[60vh] flex items-center justify-center">

        <p className="text-zinc-400">
          Checking authentication...
        </p>

      </div>
    )
  }

  if (!isAuthenticated) {

    return <Navigate to="/login" replace />

  }

  return children
}