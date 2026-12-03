import { Link } from 'react-router-dom'

export default function Footer() {

  return (
    <footer className="bg-black border-t border-zinc-800">

      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-12">

        {/* Brand Information */}
        <div>

          <h2 className="text-xl font-bold tracking-widest">
            THE BLACK STORE
          </h2>

          <p className="text-zinc-400 mt-4">
            One Colour. Endless Choices.
          </p>

          <p className="text-sm text-zinc-500 mt-4 leading-relaxed">
            Discover a curated collection of exclusively black
            products. Timeless style. Uncompromising simplicity.
          </p>

        </div>

        {/* Quick Links */}
        <div>

          <h3 className="font-semibold mb-5 tracking-wider">
            QUICK LINKS
          </h3>

          <div className="flex flex-col gap-3 text-sm text-zinc-400">

            <Link to="/" className="hover:text-white">Home</Link>

            <Link to="/shop" className="hover:text-white">Shop</Link>

            <Link to="/cart" className="hover:text-white">Shopping Cart</Link>

            <Link to="/orders" className="hover:text-white">My Orders</Link>

          </div>

        </div>

        {/* Account */}
        <div>

          <h3 className="font-semibold mb-5 tracking-wider">
            YOUR ACCOUNT
          </h3>

          <div className="flex flex-col gap-3 text-sm text-zinc-400">

            <Link to="/login" className="hover:text-white">Login</Link>

            <Link to="/signup" className="hover:text-white">Create Account</Link>

            <Link to="/profile" className="hover:text-white">Profile</Link>

          </div>

        </div>

      </div>

      <div className="border-t border-zinc-800 py-6 text-center text-sm text-zinc-500">

        © {new Date().getFullYear()} The Black Store. All rights reserved.

      </div>

    </footer>
  )
}