import {
  createContext,
  useEffect,
  useState,
} from 'react'

import {
  getUser,
  loginUser,
  logoutUser,
} from '../services/auth'


export const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)


  // Check existing login session
  const checkAuth = async () => {
    try {
      const currentUser = await getUser()
      setUser(currentUser)
    } finally {
      setLoading(false)
    }
  }


  // Check authentication when application starts
  useEffect(() => {
    checkAuth()
  }, [])


  // Login
  const login = async (email, password) => {

    const result = await loginUser(email, password)

    if (result.isSignedIn) {
      await checkAuth()
    }

    return result
  }


  // Logout
  const logout = async () => {
    await logoutUser()
    setUser(null)
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}