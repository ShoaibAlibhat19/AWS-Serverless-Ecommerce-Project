import {
  signUp,
  confirmSignUp,
  resendSignUpCode,
  signIn,
  signOut,
  getCurrentUser,
  fetchAuthSession,
  fetchUserAttributes,
  resetPassword,
  confirmResetPassword,
} from 'aws-amplify/auth'


// Register new customer
export const registerUser = async (email, password) => {
  return await signUp({
    username: email,
    password,
    options: {
      userAttributes: {
        email,
      },
    },
  })
}


// Verify email OTP
export const verifyEmail = async (email, code) => {
  return await confirmSignUp({
    username: email,
    confirmationCode: code,
  })
}


// Resend verification OTP
export const resendOTP = async (email) => {
  return await resendSignUpCode({
    username: email,
  })
}


// Login customer
export const loginUser = async (email, password) => {
  return await signIn({
    username: email,
    password,
  })
}


// Logout customer
export const logoutUser = async () => {
  return await signOut()
}


// Get current authenticated user
export const getUser = async () => {
  try {
    return await getCurrentUser()
  } catch {
    return null
  }
}


// Get customer profile
export const getUserProfile = async () => {
  return await fetchUserAttributes()
}


// Get Cognito ID token
export const getIdToken = async () => {
  const session = await fetchAuthSession()

  return session.tokens?.idToken?.toString() || null
}


// Request password reset OTP
export const forgotPassword = async (email) => {
  return await resetPassword({
    username: email,
  })
}


// Confirm password reset
export const changeForgottenPassword = async (
  email,
  code,
  newPassword
) => {
  return await confirmResetPassword({
    username: email,
    confirmationCode: code,
    newPassword,
  })
}