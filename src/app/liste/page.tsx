'use client'

import { Suspense, useState, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import { calculateAverageRating } from '@/lib/utils'
import type { Recipe } from '@/types'
import Header from '@/components/Header'
import RecipeCard, { RecipeCardSkeleton } from '@/components/RecipeCard'
import FilterPanel from '@/components/FilterPanel'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { RatingBadge, FamilyRatingDots } from '@/components/ui/StarRating'
import { Search, Grid, List, UtensilsCrossed, Plus } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

type ViewMode = 'grid' | 'list'

function ListPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  // Filter state from URL params
  const mealType = searchParams.get('mealType')
  const protein = searchParams.get('protein')
  const sortBy = searchParams.get('sortBy') || 'newest'
  const sortPerson = searchParams.get('sortPerson')

  // Fetch recipes
  const fetchRecipes = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (mealType) params.set('mealType', mealType)
      if (protein) params.set('protein', protein)
      if (searchQuery) params.set('search', searchQuery)
      if (sortBy) params.set('sortBy', sortBy)
      if (sortPerson) params.set('sortPerson', sortPerson)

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
  }, [mealType, protein, searchQuery, sortBy, sortPerson])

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

    router.push(`/liste?${params.toString()}`, { scroll: false })
  }, [router, searchParams])

  // Clear all filters
  const clearFilters = useCallback(() => {
    router.push('/liste', { scroll: false })
    setSearchQuery('')
  }, [router])

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateFilters({ search: searchQuery || null })
  }

  const totalCount = recipes.length
  const hasFilters = mealType || protein || searchQuery

  return (
    <main className="container mx-auto px-4 py-6 max-w-5xl">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">
          {nb.allRecipes}
        </h1>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex rounded-lg border border-secondary-200 overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary-100 text-primary-700' : 'bg-white text-secondary-600'}`}
              aria-label={nb.gridView}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'bg-white text-secondary-600'}`}
              aria-label={nb.listView}
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          <Link href="/oppskrift/ny">
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">{nb.addRecipe}</span>
            </Button>
          </Link>
        </div>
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

      {/* Results count */}
      <div className="mb-4 text-sm text-secondary-600">
        {hasFilters
          ? nb.showingResultsFiltered.replace('{count}', String(totalCount)).replace('{total}', String(totalCount))
          : nb.showingResults.replace('{count}', String(totalCount))
        }
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-center">
          {error}
          <Button variant="ghost" size="sm" onClick={fetchRecipes} className="ml-2">
            {nb.retry}
          </Button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4' : 'space-y-3'}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            viewMode === 'grid' ? (
              <RecipeCardSkeleton key={i} />
            ) : (
              <div key={i} className="bg-white rounded-xl p-4 flex gap-4">
                <div className="w-24 h-24 skeleton rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 skeleton rounded w-3/4" />
                  <div className="h-4 skeleton rounded w-1/2" />
                  <div className="h-4 skeleton rounded w-1/4" />
                </div>
              </div>
            )
          ))}
        </div>
      )}

      {/* Grid view */}
      {!isLoading && viewMode === 'grid' && recipes.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {recipes.map((recipe, index) => (
            <div key={recipe.id} className="fade-in" style={{ animationDelay: `${index * 30}ms` }}>
              <RecipeCard recipe={recipe} />
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {!isLoading && viewMode === 'list' && recipes.length > 0 && (
        <div className="space-y-3">
          {recipes.map((recipe, index) => (
            <RecipeListItem key={recipe.id} recipe={recipe} index={index} />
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
            {hasFilters ? nb.noResults : nb.noRecipes}
          </p>
          {hasFilters ? (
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
    </main>
  )
}

// List item component for list view
function RecipeListItem({ recipe, index }: { recipe: Recipe; index: number }) {
  const avgRating = calculateAverageRating(recipe.ratings)
  const mealTypeLabel = nb.mealTypes[recipe.mealType] || recipe.mealType
  const proteinLabel = nb.proteinTypes[recipe.protein] || recipe.protein

  return (
    <Link href={`/oppskrift/${recipe.id}`}>
      <article
        className="recipe-card bg-white rounded-xl p-4 shadow-sm border border-secondary-100 hover:border-primary-200 flex gap-4 fade-in"
        style={{ animationDelay: `${index * 30}ms` }}
      >
        {/* Thumbnail */}
        <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-secondary-100">
          {recipe.mainImagePath ? (
            <Image
              src={recipe.mainImagePath}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <UtensilsCrossed className="w-8 h-8 text-secondary-300" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-secondary-900 mb-1 truncate">
            {recipe.title}
          </h3>

          <div className="flex flex-wrap gap-1.5 mb-2">
            <Badge variant="mealType" size="sm">{mealTypeLabel}</Badge>
            {recipe.protein !== 'annet' && (
              <Badge variant="protein" size="sm">{proteinLabel}</Badge>
            )}
          </div>

          <div className="flex items-center gap-3">
            {avgRating !== null && <RatingBadge value={avgRating} size="sm" />}
            {recipe.ratings.length > 0 && (
              <FamilyRatingDots ratings={recipe.ratings} />
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}

function LoadingFallback() {
  return (
    <main className="container mx-auto px-4 py-6 max-w-5xl">
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">
        {nb.allRecipes}
      </h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <RecipeCardSkeleton key={i} />
        ))}
      </div>
    </main>
  )
}

export default function ListPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <Suspense fallback={<LoadingFallback />}>
        <ListPageContent />
      </Suspense>
    </div>
  )
}
