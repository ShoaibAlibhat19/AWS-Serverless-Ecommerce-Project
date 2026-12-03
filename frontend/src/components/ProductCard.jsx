import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'

export default function ProductCard({ product }) {

  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { addItem } = useCart()

  const handleAddToCart = async () => {

    if (!isAuthenticated) {
      toast.error('Please login first')
      navigate('/login')
      return
    }

    try {
      await addItem(product.product_id, 1)
      toast.success('Product added to cart')
    } catch (error) {
      toast.error(error.message || 'Unable to add product')
    }
  }

  return (
    <div className="group bg-zinc-950 border border-zinc-800 hover:border-zinc-500 transition overflow-hidden">

      {/* Product Image */}
      <Link to={`/product/${product.product_id}`}>

        <div className="aspect-square bg-zinc-900 overflow-hidden">

          <img
            src={product.image_url || '/placeholder.svg'}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                e.currentTarget.src = '/placeholder.svg'
              }           
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
         />

        </div>

      </Link>

      {/* Product Information */}
      <div className="p-5">

        <p className="text-xs text-zinc-500 uppercase tracking-widest">
          {product.category}
        </p>

        <Link to={`/product/${product.product_id}`}>

          <h2 className="text-lg font-semibold mt-2 hover:text-zinc-400">
            {product.name}
          </h2>

        </Link>

        <p className="text-xl font-bold mt-3">
          ₹{Number(product.price).toLocaleString('en-IN')}
        </p>

        <p className="text-xs text-zinc-500 mt-2">
          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </p>

        <button
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="w-full mt-5 border border-zinc-700 py-3 flex items-center justify-center gap-3 hover:bg-white hover:text-black transition disabled:opacity-40"
        >

          <ShoppingBag size={18} />

          {product.stock > 0 ? 'ADD TO CART' : 'SOLD OUT'}

        </button>

      </div>

    </div>
  )
}