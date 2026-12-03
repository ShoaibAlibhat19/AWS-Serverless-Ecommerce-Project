import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, RefreshCw, CheckCircle, Clock } from 'lucide-react'
import { getOrders } from '../services/api'

export default function Orders() {

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)


  // Retrieve customer orders
  const loadOrders = async () => {

    setLoading(true)
    setError(null)

    try {

      const data = await getOrders()

      const sortedOrders = [...data].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      )

      setOrders(sortedOrders)

    } catch (error) {

      setError(error.message || 'Unable to retrieve orders')

    } finally {

      setLoading(false)

    }
  }


  // Load orders when page opens
  useEffect(() => {
    loadOrders()
  }, [])


  // Order status styling
  const getStatusStyle = (status) => {

    switch (status) {

      case 'CONFIRMED':
        return 'text-green-400 bg-green-950 border-green-800'

      case 'PENDING':
        return 'text-yellow-400 bg-yellow-950 border-yellow-800'

      case 'PROCESSING':
        return 'text-blue-400 bg-blue-950 border-blue-800'

      case 'FAILED':
      case 'CANCELLED':
        return 'text-red-400 bg-red-950 border-red-800'

      default:
        return 'text-zinc-400 bg-zinc-900 border-zinc-700'

    }
  }


  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-zinc-400">
        Loading your orders...
      </div>
    )
  }


  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">

        <p className="text-red-400">{error}</p>

        <button
          onClick={loadOrders}
          className="mt-6 border border-zinc-700 px-6 py-3"
        >
          Try Again
        </button>

      </div>
    )
  }


  // No previous orders
  if (orders.length === 0) {
    return (
      <section className="min-h-[65vh] flex flex-col items-center justify-center">

        <Package size={64} className="text-zinc-600 mb-8" />

        <h1 className="text-4xl font-bold">
          No Orders Yet.
        </h1>

        <p className="text-zinc-400 mt-4">
          Your order history will appear here.
        </p>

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

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-6 mb-12">

        <div>

          <p className="text-xs text-zinc-500 tracking-[0.3em]">
            YOUR PURCHASES
          </p>

          <h1 className="text-5xl font-bold mt-4">
            My Orders.
          </h1>

          <p className="text-zinc-400 mt-4">
            View and track your orders.
          </p>

        </div>

        <button
          onClick={loadOrders}
          className="flex items-center gap-3 border border-zinc-700 px-5 py-3 hover:bg-zinc-900"
        >
          <RefreshCw size={18} />
          Refresh Orders
        </button>

      </div>


      {/* Order History */}
      <div className="space-y-8">

        {orders.map(order => (

          <div
            key={order.order_id}
            className="bg-zinc-950 border border-zinc-800"
          >

            {/* Order Header */}
            <div className="p-6 border-b border-zinc-800 flex flex-wrap justify-between gap-6">

              <div>

                <p className="text-xs text-zinc-500">
                  ORDER ID
                </p>

                <p className="text-sm mt-2 break-all">
                  {order.order_id}
                </p>

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  ORDER DATE
                </p>

                <p className="text-sm mt-2">
                  {new Date(order.created_at).toLocaleDateString('en-IN')}
                </p>

              </div>

              <div>

                <p className="text-xs text-zinc-500">
                  ORDER TOTAL
                </p>

                <p className="font-bold mt-2">
                  ₹{Number(order.total_amount).toLocaleString('en-IN')}
                </p>

              </div>

              <div className={`flex items-center gap-2 border px-4 py-2 h-fit text-sm ${getStatusStyle(order.order_status)}`}>

                {order.order_status === 'CONFIRMED'
                  ? <CheckCircle size={16} />
                  : <Clock size={16} />}

                {order.order_status}

              </div>

            </div>


            {/* Purchased Products */}
            <div className="p-6 space-y-5">

              {(order.items || []).map((item, index) => (

                <div
                  key={`${item.product_id}-${index}`}
                  className="flex items-center gap-6"
                >

                  <img
                    src={item.image_url || '/placeholder.svg'}
                    alt={item.name || 'Product'}
                    className="w-24 h-24 object-cover"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith('/placeholder.svg')) {
                        e.currentTarget.src = '/placeholder.svg'
                      }
                    }}
                  />

                  <div className="flex-1">

                    <Link to={`/product/${item.product_id}`}>

                      <h3 className="font-semibold hover:text-zinc-400">
                        {item.name || item.product_id}
                      </h3>

                    </Link>

                    <p className="text-sm text-zinc-400 mt-2">
                      Quantity: {item.quantity}
                    </p>

                    <p className="text-sm text-zinc-500 mt-1">
                      Colour: Black
                    </p>

                  </div>

                  {item.price != null && (
                    <p className="font-semibold">
                      ₹{(
                        Number(item.price) * Number(item.quantity)
                      ).toLocaleString('en-IN')}
                    </p>
                  )}

                </div>

              ))}

            </div>


            {/* Payment Information */}
            <div className="border-t border-zinc-800 p-6 flex flex-wrap justify-between gap-4">

              <p className="text-sm text-zinc-500">
                Payment Method: Demo Payment
              </p>

              <p className="text-sm text-zinc-400">
                Payment Status: {order.payment_status}
              </p>

            </div>

          </div>

        ))}

      </div>

    </section>
  )
}