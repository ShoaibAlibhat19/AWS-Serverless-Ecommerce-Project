import { Link } from 'react-router-dom'
import { ShoppingBag, User, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'

export default function Navbar() {

  const { isAuthenticated } = useAuth()
  const { cartCount } = useCart()

  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-black border-b border-zinc-800">

      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

        {/* Brand */}
        <Link
          to="/"
          className="text-xl font-bold tracking-[0.2em] text-white"
        >
          THE BLACK STORE
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-10 text-sm text-zinc-400">

          <Link to="/" className="hover:text-white transition">
            HOME
          </Link>

          <Link to="/shop" className="hover:text-white transition">
            SHOP
          </Link>

          <Link to="/orders" className="hover:text-white transition">
            MY ORDERS
          </Link>

        </div>

        {/* Account and Cart */}
        <div className="flex items-center gap-6">

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            aria-label="Account"
            className="hover:text-zinc-400 transition"
          >
            <User size={23} />
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative hover:text-zinc-400 transition"
          >
            <ShoppingBag size={23} />

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-white text-black text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>

      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="md:hidden flex flex-col gap-6 px-6 py-6 border-t border-zinc-800 text-zinc-400">

          <Link to="/" onClick={() => setMenuOpen(false)}>
            HOME
          </Link>

          <Link to="/shop" onClick={() => setMenuOpen(false)}>
            SHOP
          </Link>

          <Link to="/orders" onClick={() => setMenuOpen(false)}>
            MY ORDERS
          </Link>

        </div>
      )}

    </header>
  )
}