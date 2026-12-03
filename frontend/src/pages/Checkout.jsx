import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, ArrowLeft, Package } from 'lucide-react'
import toast from 'react-hot-toast'

import { useCart } from '../hooks/useCart'
import { getProducts, placeOrder } from '../services/api'

export default function Checkout() {

  const navigate = useNavigate()

  const {
    cartItems,
    removeItem,
    loading: cartLoading,
    error: cartError,
  } = useCart()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [error, setError] = useState(null)


  // Retrieve product information
  useEffect(() => {

    getProducts()
      .then(setProducts)
      .catch(error => setError(error.message))
      .finally(() => setLoading(false))

  }, [])


  // Combine cart items with product information
  const items = cartItems.map(item => ({
    ...item,
    product: products.find(
      product => product.product_id === item.product_id
    ),
  }))


  // Calculate total amount
  const totalAmount = items.reduce(
    (total, item) =>
      total + Number(item.product?.price || 0) * Number(item.quantity),
    0
  )


  // Check product availability
  const unavailable = items.some(item =>
    !item.product ||
    Number(item.quantity) < 1 ||
    Number(item.quantity) > Number(item.product.stock)
  )


  // Place customer order
  const handlePlaceOrder = async () => {

    if (items.length === 0 || unavailable || placingOrder) {
      return
    }

    setPlacingOrder(true)

    try {

      const orderItems = items.map(item => ({
        product_id: item.product_id,
        name: item.product.name,
        quantity: Number(item.quantity),
        price: Number(item.product.price),
        image_url: item.product.image_url || '/placeholder.svg',
      }))

      await placeOrder(orderItems, totalAmount)

      toast.success('Order placed successfully!')


      // Clear shopping cart after successful order
      try {

        for (const item of items) {
          await removeItem(item.product_id)
        }

      } catch {

        toast.error('Order placed, but cart could not be fully cleared')

      }

      navigate('/orders', { replace: true })

    } catch (error) {

      toast.error(error.message || 'Unable to place order')

    } finally {

      setPlacingOrder(false)

    }
  }


  if (loading || cartLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-zinc-400">
        Preparing checkout...
      </div>
    )
  }


  if (error || cartError) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-red-400">
        {error || cartError}
      </div>
    )
  }


  if (items.length === 0) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center">

        <Package size={56} className="text-zinc-600 mb-6" />

        <h1 className="text-3xl font-bold">
          Your Cart Is Empty.
        </h1>

        <Link
          to="/shop"
          className="mt-8 bg-white text-black px-8 py-4 font-bold"
        >
          EXPLORE COLLECTION
        </Link>

      </section>
    )
  }


  return (
    <section className="max-w-7xl mx-auto px-6 py-16">

      <Link
        to="/cart"
        className="flex items-center gap-3 text-zinc-400 hover:text-white mb-10"
      >
        <ArrowLeft size={20} />
        Back to Cart
      </Link>

      <p className="text-xs text-zinc-500 tracking-[0.3em]">
        FINAL STEP
      </p>

      <h1 className="text-5xl font-bold mt-4 mb-12">
        Checkout.
      </h1>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* Order Items */}
        <div className="lg:col-span-2">

          <h2 className="text-2xl font-bold mb-6">
            Review Your Order
          </h2>

          <div className="space-y-4">

            {items.map(item => (

              <div
                key={item.product_id}
                className="flex items-center gap-6 bg-zinc-950 border border-zinc-800 p-5"
              >

                <img
                  src={item.product?.image_url || '/placeholder.svg'}
                  alt={item.product?.name || 'Product'}
                  className="w-24 h-24 object-cover"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                      e.currentTarget.src = '/placeholder.svg'
                    }
                  }}
                />

                <div className="flex-1">

                  <h3 className="font-semibold">
                    {item.product?.name || 'Product unavailable'}
                  </h3>

                  <p className="text-sm text-zinc-400 mt-2">
                    Quantity: {item.quantity}
                  </p>

                  <p className="text-sm text-zinc-500 mt-1">
                    Colour: Black
                  </p>

                </div>

                <p className="font-bold">

                  ₹{(
                    Number(item.product?.price || 0) *
                    Number(item.quantity)
                  ).toLocaleString('en-IN')}

                </p>

              </div>

            ))}

          </div>


          {/* Demonstration Payment */}
          <div className="mt-10 border border-zinc-800 bg-zinc-950 p-8">

            <h2 className="text-xl font-bold mb-5">
              Payment Method
            </h2>

            <div className="flex items-center gap-4">

              <ShieldCheck size={28} />

              <div>

                <p className="font-semibold">
                  Demo Payment
                </p>

                <p className="text-sm text-zinc-500 mt-2">
                  No actual payment will be collected.
                </p>

              </div>

            </div>

          </div>

        </div>


        {/* Order Summary */}
        <div className="border border-zinc-800 bg-zinc-950 p-8 h-fit">

          <h2 className="text-2xl font-bold mb-8">
            Order Summary
          </h2>

          <div className="flex justify-between text-zinc-400 mb-5">
            <span>Subtotal</span>
            <span>₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex justify-between text-zinc-400 mb-5">
            <span>Shipping</span>
            <span>Free</span>
          </div>

          <div className="border-t border-zinc-700 pt-6 mt-6 flex justify-between text-xl font-bold">

            <span>Total</span>
            <span>₹{totalAmount.toLocaleString('en-IN')}</span>

          </div>

          {unavailable && (
            <p className="text-red-400 text-sm mt-6">
              Some products are unavailable. Please update your cart.
            </p>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder || unavailable}
            className="w-full mt-8 bg-white text-black py-4 font-bold hover:bg-zinc-300 transition disabled:opacity-40"
          >

            {placingOrder ? 'PLACING ORDER...' : 'PLACE ORDER'}

          </button>

          <p className="text-xs text-zinc-500 text-center mt-5">
            Secure demo checkout. No real transaction.
          </p>

        </div>

      </div>

    </section>
  )
}