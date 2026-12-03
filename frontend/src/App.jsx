import {
  HashRouter,
  Routes,
  Route,
} from 'react-router-dom'

import { Toaster } from 'react-hot-toast'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import Profile from './pages/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'



// Temporary component for upcoming pages
function Placeholder({ title }) {

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">

      <h1 className="text-4xl font-bold">
        {title}
      </h1>

      <p className="text-zinc-500 mt-4">
        Coming Soon
      </p>

    </div>
  )
}


export default function App() {

  return (
    <HashRouter>

      <div className="min-h-screen flex flex-col bg-black text-white">

        <Navbar />

        <main className="flex-1">

          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/shop" element={<Shop />} />

            <Route path="/product/:id" element={<ProductDetails />} />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />

            <Route path="/verify-email" element={<VerifyEmail />} />

            <Route path="/forgot-password" element={<ForgotPassword />}/>

            <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />

            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />

            <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            <Route path="*" element={<Placeholder title="Page Not Found" />} />

          </Routes>

        </main>

        <Footer />

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181b',
              color: '#ffffff',
              border: '1px solid #3f3f46',
            },
          }}
        />

      </div>

    </HashRouter>
  )
}