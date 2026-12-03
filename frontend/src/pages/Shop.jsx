import { useEffect, useState } from 'react'
import { Search, PackageOpen } from 'lucide-react'

import { getProducts } from '../services/api'
import ProductCard from '../components/ProductCard'
import { useSearchParams } from 'react-router-dom'

export default function Shop() {

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
//   const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('default')
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || 'All'

  const setCategory = (value) => {
    setSearchParams(value === 'All' ? {} : { category: value })
  }
  // Retrieve products from AWS backend
  useEffect(() => {

    const loadProducts = async () => {

      try {

        const data = await getProducts()
        setProducts(data)

      } catch (error) {

        setError(error.message || 'Unable to load products')

      } finally {

        setLoading(false)

      }
    }

    loadProducts()

  }, [])


  // Generate categories from existing products
  const categories = [
    'All',
    ...new Set(products.map(product => product.category)),
  ]


  // Search and filter products
  const filteredProducts = products.filter(product => {

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory

  })


  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {

    if (sort === 'price-low') {
      return Number(a.price) - Number(b.price)
    }

    if (sort === 'price-high') {
      return Number(b.price) - Number(a.price)
    }

    if (sort === 'name') {
      return a.name.localeCompare(b.name)
    }

    return 0

  })


  return (
    <section className="max-w-7xl mx-auto px-6 py-16">

      {/* Shop Heading */}
      <div className="mb-12">

        <p className="text-zinc-500 text-xs tracking-[0.3em]">
          THE COLLECTION
        </p>

        <h1 className="text-5xl md:text-6xl font-bold mt-4">
          Shop Black.
        </h1>

        <p className="text-zinc-400 mt-5">
          One colour. A collection without limits.
        </p>

      </div>


      {/* Search and Sorting */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">

        <div className="relative flex-1">

          <Search
            size={20}
            className="absolute left-4 top-4 text-zinc-500"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-zinc-950 border border-zinc-700 pl-12 pr-4 py-4 focus:outline-none focus:border-white"
          />

        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort products"
          className="bg-zinc-950 border border-zinc-700 px-5 py-4"
        >

          <option value="default">Sort by</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>

        </select>

      </div>


      {/* Category Filters */}
      <div className="flex flex-wrap gap-3 mb-10">

        {categories.map(item => (

          <button
            key={item}
            onClick={() => setCategory(item)}
            className={`px-6 py-3 text-sm border transition ${
              category === item
                ? 'bg-white text-black border-white'
                : 'border-zinc-700 text-zinc-400 hover:border-white'
            }`}
          >

            {item}

          </button>

        ))}

      </div>


      {/* Product Count */}
      <p className="text-sm text-zinc-500 mb-6">

        {sortedProducts.length} Products

      </p>


      {/* Loading State */}
      {loading ? (

        <div className="text-center py-24 text-zinc-400">
          Loading collection...
        </div>

      ) : error ? (

        <div className="text-center py-24 text-red-400">
          {error}
        </div>

      ) : sortedProducts.length === 0 ? (

        <div className="text-center py-24">

          <PackageOpen
            size={56}
            className="mx-auto text-zinc-600 mb-5"
          />

          <h2 className="text-2xl font-bold">
            No Products Found
          </h2>

          <p className="text-zinc-500 mt-3">
            Our collection is waiting to be discovered.
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {sortedProducts.map(product => (

            <ProductCard
              key={product.product_id}
              product={product}
            />

          ))}

        </div>

      )}

    </section>
  )
}