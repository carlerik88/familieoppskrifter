'use client'

import { Suspense, useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import type { Recipe } from '@/types'
import Header from '@/components/Header'
import RecipeCard, { RecipeCardSkeleton } from '@/components/RecipeCard'
import FilterPanel, { FilterChips } from '@/components/FilterPanel'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Shuffle, Search, UtensilsCrossed, Plus } from 'lucide-react'
import Link from 'next/link'

function HomePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Filter state from URL params
  const mealType = searchParams.get('mealType')
  const protein = searchParams.get('protein')
  const sortBy = searchParams.get('sortBy') || 'newest'
  const sortPerson = searchParams.get('sortPerson')

  // Fetch recipes
  const fetchRecipes = useCallback(async (randomize = false) => {
    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (mealType) params.set('mealType', mealType)
      if (protein) params.set('protein', protein)
      if (searchQuery) params.set('search', searchQuery)
      params.set('limit', '4')
      if (randomize) params.set('random', 'true')

      const response = await fetch(`/api/recipes?${params}`)
      if (!response.ok) throw new Error('Failed to fetch')

      const data = await response.json()
      setRecipes(data)
    } catch (err) {
      setError('Kunne ikke hente oppskrifter')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [mealType, protein, searchQuery])

  // Initial fetch and on filter changes
  useEffect(() => {
    fetchRecipes()
  }, [fetchRecipes])

  // Update URL with filters
  const updateFilters = useCallback((updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString())

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
    })

    router.push(`/?${params.toString()}`, { scroll: false })
  }, [router, searchParams])

  // Clear all filters
  const clearFilters = useCallback(() => {
    router.push('/', { scroll: false })
    setSearchQuery('')
  }, [router])

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchRecipes()
  }

  // Randomize with current filters
  const handleRandomize = () => {
    fetchRecipes(true)
  }

  return (
    <main className="container mx-auto px-4 py-6 max-w-4xl">
      {/* Hero / Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 mb-2">
          {nb.appName}
        </h1>
        <p className="text-secondary-600">{nb.appDescription}</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <Input
            type="search"
            placeholder={nb.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="outline">
            <Search className="w-5 h-5" />
          </Button>
        </form>

        <FilterPanel
          mealType={mealType}
          protein={protein}
          sortBy={sortBy}
          sortPerson={sortPerson}
          onMealTypeChange={(value) => updateFilters({ mealType: value })}
          onProteinChange={(value) => updateFilters({ protein: value })}
          onSortByChange={(value) => updateFilters({ sortBy: value })}
          onSortPersonChange={(value) => updateFilters({ sortPerson: value })}
          onClear={clearFilters}
        />
      </div>

      {/* Quick filter chips */}
      <div className="mb-6">
        <FilterChips
          mealType={mealType}
          protein={protein}
          onMealTypeChange={(value) => updateFilters({ mealType: value })}
          onProteinChange={(value) => updateFilters({ protein: value })}
        />
      </div>

      {/* Active filters display */}
      {(mealType || protein) && (
        <div className="flex items-center gap-2 mb-4 text-sm text-secondary-600">
          <span>Filtrerer:</span>
          {mealType && (
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              {nb.mealTypes[mealType]}
            </span>
          )}
          {protein && (
            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
              {nb.proteinTypes[protein]}
            </span>
          )}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-center">
          {error}
          <Button variant="ghost" size="sm" onClick={() => fetchRecipes()} className="ml-2">
            {nb.retry}
          </Button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Recipe grid */}
      {!isLoading && recipes.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          {recipes.map((recipe, index) => (
            <div key={recipe.id} className="fade-in" style={{ animationDelay: `${index * 50}ms` }}>
              <RecipeCard recipe={recipe} />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && recipes.length === 0 && !error && (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UtensilsCrossed className="w-10 h-10 text-secondary-400" />
          </div>
          <p className="text-secondary-600 mb-4">
            {mealType || protein ? nb.noResults : nb.noRecipes}
          </p>
          {(mealType || protein) ? (
            <Button variant="outline" onClick={clearFilters}>
              {nb.clearFilters}
            </Button>
          ) : (
            <Link href="/oppskrift/ny">
              <Button variant="primary">
                <Plus className="w-5 h-5 mr-2" />
                {nb.addRecipe}
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Randomize button */}
      {!isLoading && recipes.length > 0 && (
        <div className="flex justify-center">
          <Button
            variant="primary"
            size="lg"
            onClick={handleRandomize}
            className="shadow-lg"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            {nb.randomize}
          </Button>
        </div>
      )}

      {/* Quick links */}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/liste">
          <Button variant="outline">
            {nb.allRecipes}
          </Button>
        </Link>
        <Link href="/oppskrift/ny">
          <Button variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            {nb.addRecipe}
          </Button>
        </Link>
      </div>
    </main>
  )
}

function LoadingFallback() {
  return (
    <main className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 mb-2">
          {nb.appName}
        </h1>
        <p className="text-secondary-600">{nb.appDescription}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <RecipeCardSkeleton key={i} />
        ))}
      </div>
    </main>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <Suspense fallback={<LoadingFallback />}>
        <HomePageContent />
      </Suspense>
    </div>
  )
}
