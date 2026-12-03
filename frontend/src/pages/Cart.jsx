import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

import { useCart } from '../hooks/useCart'
import { getProducts } from '../services/api'

export default function Cart() {

  const {
    cartItems,
    updateItem,
    removeItem,
    loading,
    error,
  } = useCart()

  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productError, setProductError] = useState(null)
  const [updating, setUpdating] = useState(false)


  // Retrieve product information
  useEffect(() => {

    getProducts()
      .then(setProducts)
      .catch(error => setProductError(error.message))
      .finally(() => setProductsLoading(false))

  }, [])


  // Combine cart items with product information
  const items = cartItems.map(item => ({
    ...item,
    product: products.find(
      product => product.product_id === item.product_id
    ),
  }))


  // Calculate subtotal
  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.product?.price || 0) * Number(item.quantity),
    0
  )

  const unavailable = items.some(item =>
    !item.product || Number(item.quantity) > Number(item.product.stock)
  )


  // Update product quantity
  const handleQuantity = async (productId, quantity) => {

    if (quantity < 1) return

    setUpdating(true)

    try {
      await updateItem(productId, quantity)
      toast.success('Cart updated')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUpdating(false)
    }
  }


  // Remove product from cart
  const handleRemove = async (productId) => {

    setUpdating(true)

    try {
      await removeItem(productId)
      toast.success('Product removed')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUpdating(false)
    }
  }


  if (loading || productsLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-zinc-400">
        Loading shopping cart...
      </div>
    )
  }


  if (error || productError) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-red-400">
        {error || productError}
      </div>
    )
  }


  // Empty shopping cart
  if (cartItems.length === 0) {
    return (
      <section className="min-h-[65vh] flex flex-col items-center justify-center px-6">

        <ShoppingBag size={64} className="text-zinc-600 mb-8" />

        <h1 className="text-4xl font-bold">
          Your Cart Is Empty.
        </h1>

        <p className="text-zinc-400 mt-4">
          Discover something worth adding.
        </p>

        <Link
          to="/shop"
          className="mt-8 bg-white text-black px-8 py-4 font-semibold"
        >
          EXPLORE COLLECTION
        </Link>

      </section>
    )
  }


  return (
    <section className="max-w-7xl mx-auto px-6 py-16">

      <p className="text-xs text-zinc-500 tracking-[0.3em]">
        YOUR SELECTION
      </p>

      <h1 className="text-5xl font-bold mt-4 mb-12">
        Shopping Cart.
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">


        {/* Shopping Cart Items */}
        <div className="lg:col-span-2 space-y-6">

          {items.map(item => (

            <div
              key={item.product_id}
              className="flex flex-col sm:flex-row gap-6 border border-zinc-800 bg-zinc-950 p-5"
            >

              {/* Product Image */}
              <Link to={`/product/${item.product_id}`}>

                <img
                  src={item.product?.image_url || '/placeholder.svg'}
                  alt={item.product?.name || 'Product'}
                  className="w-32 h-32 object-cover"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                      e.currentTarget.src = '/placeholder.svg'
                    }
                  }}
                />

              </Link>


              {/* Product Information */}
              <div className="flex-1">

                <p className="text-xs text-zinc-500 uppercase">
                  {item.product?.category}
                </p>

                <Link to={`/product/${item.product_id}`}>
                  <h2 className="text-xl font-semibold mt-2">
                    {item.product?.name || 'Product unavailable'}
                  </h2>
                </Link>

                <p className="mt-3">
                  ₹{Number(item.product?.price || 0).toLocaleString('en-IN')}
                </p>

                <p className="text-sm text-zinc-500 mt-2">
                  Colour: Black
                </p>


                {/* Quantity Controls */}
                <div className="inline-flex items-center border border-zinc-700 mt-5">

                  <button
                    aria-label="Decrease quantity"
                    disabled={updating || item.quantity <= 1}
                    onClick={() =>
                      handleQuantity(item.product_id, Number(item.quantity) - 1)
                    }
                    className="p-3 hover:bg-zinc-800 disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="px-5">
                    {item.quantity}
                  </span>

                  <button
                    aria-label="Increase quantity"
                    disabled={
                      updating ||
                      !item.product ||
                      Number(item.quantity) >= Number(item.product.stock)
                    }
                    onClick={() =>
                      handleQuantity(item.product_id, Number(item.quantity) + 1)
                    }
                    className="p-3 hover:bg-zinc-800 disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>

                </div>

              </div>


              {/* Remove Product and Total */}
              <div className="flex flex-col justify-between items-end">

                <button
                  aria-label="Remove product"
                  disabled={updating}
                  onClick={() => handleRemove(item.product_id)}
                  className="text-zinc-500 hover:text-red-400"
                >
                  <Trash2 size={20} />
                </button>

                <p className="font-bold text-lg">
                  ₹{(
                    Number(item.product?.price || 0) * Number(item.quantity)
                  ).toLocaleString('en-IN')}
                </p>

              </div>

            </div>

          ))}

          <Link
            to="/shop"
            className="inline-block text-zinc-400 hover:text-white mt-4"
          >
            ← Continue Shopping
          </Link>

        </div>


        {/* Order Summary */}
        <div>

          <div className="border border-zinc-800 bg-zinc-950 p-8">

            <h2 className="text-2xl font-bold mb-8">
              Order Summary
            </h2>

            <div className="flex justify-between text-zinc-400 mb-5">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-zinc-400 mb-5">
              <span>Shipping</span>
              <span>Free</span>
            </div>

            <div className="border-t border-zinc-700 pt-6 mt-6 flex justify-between text-xl font-bold">

              <span>Total</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>

            </div>

            {unavailable ? (

              <p className="mt-8 text-sm text-red-400">
                Remove unavailable products or adjust quantities before checkout.
              </p>

            ) : (

              <Link
                to="/checkout"
                className="mt-8 w-full bg-white text-black py-4 flex items-center justify-center gap-3 font-bold hover:bg-zinc-300 transition"
              >

                CHECKOUT
                <ArrowRight size={20} />

              </Link>

            )}

          </div>

        </div>

      </div>

    </section>
  )
}