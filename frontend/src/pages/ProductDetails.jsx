import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ShoppingBag, Minus, Plus, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

import { getProduct } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'

export default function ProductDetails() {

  const { id } = useParams()
  const navigate = useNavigate()

  const { isAuthenticated } = useAuth()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState(null)


  // Retrieve product details
  useEffect(() => {

    const loadProduct = async () => {

      setLoading(true)
      setError(null)
      setQuantity(1)

      try {

        const data = await getProduct(id)
        setProduct(data)

      } catch (error) {

        setError(error.message || 'Unable to load product')

      } finally {

        setLoading(false)

      }
    }

    loadProduct()

  }, [id])


  // Add product to shopping cart
  const handleAddToCart = async () => {

    if (!isAuthenticated) {
      toast.error('Please login first')
      navigate('/login')
      return
    }

    setAdding(true)

    try {

      await addItem(product.product_id, quantity)
      toast.success('Product added to cart')

    } catch (error) {

      toast.error(error.message || 'Unable to add product')

    } finally {

      setAdding(false)

    }
  }


  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-zinc-400">
        Loading product...
      </div>
    )
  }


  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">

        <h1 className="text-3xl font-bold">
          Product unavailable
        </h1>

        <p className="text-zinc-400 mt-4">
          {error || 'Product not found'}
        </p>

        <Link to="/shop" className="mt-6 underline">
          Back to Shop
        </Link>

      </div>
    )
  }


  return (
    <section className="max-w-7xl mx-auto px-6 py-16">

      {/* Back Navigation */}
      <Link
        to="/shop"
        className="flex items-center gap-3 text-zinc-400 hover:text-white mb-10"
      >
        <ArrowLeft size={20} />
        Back to Collection
      </Link>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">


        {/* Product Image */}
        <div className="bg-zinc-950 border border-zinc-800 aspect-square overflow-hidden">

          <img
            src={product.image_url || '/placeholder.svg'}
            alt={product.name}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                e.currentTarget.src = '/placeholder.svg'
              }
            }}
            className="w-full h-full object-cover"
          />

        </div>


        {/* Product Information */}
        <div className="flex flex-col justify-center">

          <p className="text-zinc-500 uppercase tracking-[0.3em] text-xs">
            {product.category}
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-5">
            {product.name}
          </h1>

          <p className="text-3xl font-semibold mt-6">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>

          <p className="text-zinc-400 leading-relaxed mt-8">
            {product.description}
          </p>


          {/* Colour */}
          <div className="mt-8">

            <p className="text-sm text-zinc-500 mb-3">
              COLOUR
            </p>

            <div className="flex items-center gap-3">

              <div className="w-8 h-8 rounded-full bg-black border border-zinc-500" />

              <span>Black</span>

            </div>

          </div>


          {/* Stock Availability */}
          <p className="text-sm text-zinc-400 mt-8">

            {product.stock > 0
              ? `${product.stock} items available`
              : 'Out of Stock'}

          </p>


          {/* Quantity Selector */}
          <div className="mt-6">

            <p className="text-sm text-zinc-500 mb-3">
              QUANTITY
            </p>

            <div className="inline-flex items-center border border-zinc-700">

              <button
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
                className="p-4 hover:bg-zinc-800 disabled:opacity-30"
              >
                <Minus size={18} />
              </button>

              <span className="px-6">
                {quantity}
              </span>

              <button
                aria-label="Increase quantity"
                disabled={quantity >= product.stock}
                onClick={() => setQuantity(quantity + 1)}
                className="p-4 hover:bg-zinc-800 disabled:opacity-30"
              >
                <Plus size={18} />
              </button>

            </div>

          </div>


          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock <= 0}
            className="mt-8 bg-white text-black py-4 flex items-center justify-center gap-3 font-bold hover:bg-zinc-300 transition disabled:opacity-40"
          >

            <ShoppingBag size={20} />

            {product.stock <= 0
              ? 'SOLD OUT'
              : adding
                ? 'ADDING...'
                : 'ADD TO CART'}

          </button>

        </div>

      </div>

    </section>
  )
}