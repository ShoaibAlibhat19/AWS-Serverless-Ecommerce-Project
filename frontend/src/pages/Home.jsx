import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ShieldCheck,
  Truck,
  PackageCheck,
} from 'lucide-react'

import { getProducts } from '../services/api'
import ProductCard from '../components/ProductCard'


const categories = [
  {
    name: 'Fashion',
    image: '/images/hoodie.jpg',
  },
  {
    name: 'Electronics',
    image: '/images/headphones.jpg',
  },
  {
    name: 'Footwear',
    image: '/images/sneakers.jpg',
  },
  {
    name: 'Accessories',
    image: '/images/watch.jpg',
  },
  {
    name: 'Lifestyle',
    image: '/images/bottle.jpg',
  },
  {
    name: 'Home & Decor',
    image: '/images/lamp.jpg',
  },
]


export default function Home() {

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)


  // Retrieve featured products from AWS
  useEffect(() => {

    getProducts()
      .then(setProducts)
      .catch(error => setError(error.message))
      .finally(() => setLoading(false))

  }, [])


  const featuredProducts = products.slice(0, 4)


  return (
    <>


      {/* HERO SECTION */}

      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-black">

        <div className="absolute inset-0">

          <img
            src="/images/headphones.jpg"
            alt="Black wireless headphones"
            className="w-full h-full object-cover object-center opacity-40"
          />

          <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-transparent" />

        </div>


        <div className="relative z-10 max-w-7xl w-full mx-auto px-6 py-24">

          <p className="text-xs text-zinc-400 tracking-[0.5em] mb-8">
            THE ART OF BLACK
          </p>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight leading-none">

            ONE COLOUR.
            <br />
            ENDLESS
            <br />
            CHOICES.

          </h1>

          <p className="text-zinc-400 text-lg max-w-lg mt-8 leading-relaxed">

            Discover a curated collection of exclusively black products.
            Designed for those who appreciate simplicity, elegance
            and timeless style.

          </p>


          <Link
            to="/shop"
            className="inline-flex items-center gap-5 bg-white text-black px-8 py-4 font-bold mt-10 hover:bg-zinc-300 transition"
          >

            EXPLORE COLLECTION

            <ArrowRight size={20} />

          </Link>

        </div>

      </section>



      {/* SHOP BY CATEGORY */}

      <section className="max-w-7xl mx-auto px-6 py-24">

        <p className="text-xs text-zinc-500 tracking-[0.3em] mb-4">
          FIND YOUR BLACK
        </p>

        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Shop by Category.
        </h2>

        <p className="text-zinc-400 mb-12">
          Different collections. One timeless colour.
        </p>


        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">

          {categories.map(category => (

            <Link
              key={category.name}
              to={`/shop?category=${encodeURIComponent(category.name)}`}
              className="group relative aspect-square overflow-hidden border border-zinc-800"
            >

              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
              />


              <div className="absolute inset-0 bg-linear-to-t from-black/95 via-transparent to-transparent" />


              <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-between items-center">

                <h3 className="text-xl md:text-2xl font-bold">
                  {category.name}
                </h3>

                <ArrowRight
                  size={22}
                  className="group-hover:translate-x-1 transition"
                />

              </div>

            </Link>

          ))}

        </div>

      </section>



      {/* FEATURED PRODUCTS */}

      <section className="bg-zinc-950 border-y border-zinc-800">

        <div className="max-w-7xl mx-auto px-6 py-24">

          <div className="flex flex-wrap justify-between items-end gap-6 mb-12">

            <div>

              <p className="text-xs text-zinc-500 tracking-[0.3em] mb-4">
                THE BLACK COLLECTION
              </p>

              <h2 className="text-4xl md:text-5xl font-bold">
                Featured Products.
              </h2>

              <p className="text-zinc-400 mt-4">
                Handpicked essentials for your everyday lifestyle.
              </p>

            </div>


            <Link
              to="/shop"
              className="flex items-center gap-3 border border-zinc-700 px-6 py-3 hover:bg-white hover:text-black transition"
            >

              VIEW ALL PRODUCTS

              <ArrowRight size={18} />

            </Link>

          </div>


          {loading ? (

            <p className="text-center text-zinc-400 py-16">
              Loading collection...
            </p>

          ) : error ? (

            <p className="text-center text-red-400 py-16">
              {error}
            </p>

          ) : featuredProducts.length === 0 ? (

            <p className="text-center text-zinc-400 py-16">
              Our collection is coming soon.
            </p>

          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

              {featuredProducts.map(product => (

                <ProductCard
                  key={product.product_id}
                  product={product}
                />

              ))}

            </div>

          )}

        </div>

      </section>



      {/* BRAND SECTION */}

      <section className="max-w-7xl mx-auto px-6 py-24">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          <div className="overflow-hidden border border-zinc-800">

            <img
              src="/images/watch.jpg"
              alt="Minimalist black watch"
              loading="lazy"
              className="w-full aspect-square object-cover"
            />

          </div>


          <div>

            <p className="text-xs text-zinc-500 tracking-[0.3em] mb-6">
              OUR PHILOSOPHY
            </p>

            <h2 className="text-5xl md:text-6xl font-bold leading-tight">

              Black Is More
              <br />
              Than A Colour.

            </h2>

            <p className="text-zinc-400 mt-8 leading-relaxed text-lg">

              It is simplicity without compromise.
              Elegance without excess.
              A timeless choice in a world full of trends.

            </p>

            <p className="text-zinc-400 mt-5 leading-relaxed">

              At The Black Store, every product celebrates
              the beauty and versatility of black.

            </p>


            <Link
              to="/shop"
              className="inline-flex items-center gap-4 mt-8 border-b border-white pb-3"
            >

              DISCOVER THE COLLECTION

              <ArrowRight size={18} />

            </Link>

          </div>

        </div>

      </section>



      {/* STORE FEATURES */}

      <section className="border-t border-zinc-800 bg-zinc-950">

        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">


          <div>

            <Truck size={32} className="mx-auto mb-5" />

            <h3 className="font-bold tracking-wider">
              FREE SHIPPING
            </h3>

            <p className="text-sm text-zinc-500 mt-3">
              Complimentary shipping in our demo store.
            </p>

          </div>


          <div>

            <ShieldCheck size={32} className="mx-auto mb-5" />

            <h3 className="font-bold tracking-wider">
              SECURE ACCOUNT
            </h3>

            <p className="text-sm text-zinc-500 mt-3">
              Protected by secure customer authentication.
            </p>

          </div>


          <div>

            <PackageCheck size={32} className="mx-auto mb-5" />

            <h3 className="font-bold tracking-wider">
              ORDER TRACKING
            </h3>

            <p className="text-sm text-zinc-500 mt-3">
              View the latest status of your demo orders.
            </p>

          </div>


        </div>

      </section>


    </>
  )
}