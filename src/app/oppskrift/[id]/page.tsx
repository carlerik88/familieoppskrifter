'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import { formatIngredient } from '@/lib/unitConversion'
import { calculateAverageRating } from '@/lib/utils'
import { FAMILY_MEMBERS, type FamilyMember, type Recipe } from '@/types'
import Header from '@/components/Header'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import StarRating, { RatingBadge } from '@/components/ui/StarRating'
import { UtensilsCrossed, Users, ExternalLink, Pencil, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function RecipeDetailPage() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Fetch recipe
  useEffect(() => {
    async function fetchRecipe() {
      try {
        const response = await fetch(`/api/recipes/${id}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Oppskriften ble ikke funnet')
          }
          throw new Error('Kunne ikke hente oppskriften')
        }
        const data = await response.json()
        setRecipe(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'En feil oppstod')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecipe()
  }, [id])

  // Handle rating update
  const handleRatingChange = async (person: FamilyMember, value: number) => {
    if (!recipe) return

    // Optimistic update
    setRecipe((prev) => {
      if (!prev) return prev
      const existingIndex = prev.ratings.findIndex((r) => r.person === person)
      const newRatings = [...prev.ratings]
      if (existingIndex >= 0) {
        newRatings[existingIndex] = { ...newRatings[existingIndex], value }
      } else {
        newRatings.push({ person, value, updatedAt: new Date() })
      }
      return { ...prev, ratings: newRatings }
    })

    try {
      await fetch(`/api/recipes/${id}/rating`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ person, value }),
      })
    } catch (err) {
      console.error('Failed to update rating:', err)
    }
  }

  // Handle delete
  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/recipes/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Delete failed')
      router.push('/')
    } catch (err) {
      setError('Kunne ikke slette oppskriften')
      setShowDeleteModal(false)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Header showBack />
        <main className="container mx-auto px-4 py-6 max-w-2xl">
          <div className="animate-pulse space-y-4">
            <div className="aspect-video bg-secondary-200 rounded-2xl" />
            <div className="h-8 bg-secondary-200 rounded w-3/4" />
            <div className="h-4 bg-secondary-200 rounded w-1/2" />
          </div>
        </main>
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Header showBack />
        <main className="container mx-auto px-4 py-6 max-w-2xl">
          <div className="text-center py-12">
            <UtensilsCrossed className="w-16 h-16 text-secondary-300 mx-auto mb-4" />
            <p className="text-secondary-600 mb-4">{error || 'Oppskriften ble ikke funnet'}</p>
            <Link href="/">
              <Button variant="primary">{nb.back}</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const avgRating = calculateAverageRating(recipe.ratings)
  const mealTypeLabel = nb.mealTypes[recipe.mealType] || recipe.mealType
  const proteinLabel = nb.proteinTypes[recipe.protein] || recipe.protein

  return (
    <div className="min-h-screen bg-stone-50 pb-8">
      <Header showBack title={recipe.title} />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Main image */}
        <div className="relative aspect-video rounded-2xl overflow-hidden bg-secondary-100 mb-6">
          {recipe.mainImagePath ? (
            <Image
              src={recipe.mainImagePath}
              alt={recipe.title}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <UtensilsCrossed className="w-20 h-20 text-secondary-300" />
            </div>
          )}
        </div>

        {/* Title and badges */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-secondary-900 mb-3">
            {recipe.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="mealType" size="md">{mealTypeLabel}</Badge>
            {recipe.protein !== 'annet' && (
              <Badge variant="protein" size="md">{proteinLabel}</Badge>
            )}
            {avgRating !== null && <RatingBadge value={avgRating} size="md" />}
          </div>

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-secondary-600">
            {recipe.servings && (
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {recipe.servings} porsjoner
              </div>
            )}
            {recipe.sourceName && (
              <div className="flex items-center gap-1">
                <ExternalLink className="w-4 h-4" />
                {recipe.sourceUrl ? (
                  <a
                    href={recipe.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline"
                  >
                    {recipe.sourceName}
                  </a>
                ) : (
                  recipe.sourceName
                )}
              </div>
            )}
          </div>

          {recipe.description && (
            <p className="mt-4 text-secondary-700">{recipe.description}</p>
          )}
        </div>

        {/* Ratings section */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            {nb.ratings}
          </h2>

          <div className="space-y-3">
            {FAMILY_MEMBERS.map((member) => {
              const rating = recipe.ratings.find((r) => r.person === member)
              return (
                <StarRating
                  key={member}
                  label={nb.familyMembers[member]}
                  value={rating?.value ?? null}
                  onChange={(value) => handleRatingChange(member, value)}
                  size="md"
                />
              )
            })}
          </div>

          {avgRating !== null && (
            <div className="mt-4 pt-4 border-t border-secondary-100 flex items-center justify-between">
              <span className="text-secondary-600">{nb.averageRating}</span>
              <span className="text-lg font-semibold text-secondary-900">
                {avgRating.toFixed(1)} / 5
              </span>
            </div>
          )}
        </section>

        {/* Ingredients */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            {nb.ingredients}
          </h2>

          {recipe.ingredients.length > 0 ? (
            <ul className="space-y-2">
              {recipe.ingredients.map((ing, index) => (
                <li
                  key={ing.id || index}
                  className="flex items-start gap-2 py-1 border-b border-secondary-50 last:border-0"
                >
                  <span className="w-2 h-2 mt-2 rounded-full bg-primary-400 flex-shrink-0" />
                  <span className="text-secondary-800">
                    {formatIngredient(ing)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-secondary-500 italic">{nb.noIngredients}</p>
          )}
        </section>

        {/* Steps */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            {nb.steps}
          </h2>

          {recipe.steps.length > 0 ? (
            <ol className="space-y-4">
              {recipe.steps.map((step, index) => (
                <li key={step.id || index} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-secondary-800 leading-relaxed">
                      {step.text}
                    </p>
                    {step.imagePath && (
                      <div className="mt-3 relative aspect-video max-w-sm rounded-xl overflow-hidden bg-secondary-100">
                        <Image
                          src={step.imagePath}
                          alt={`Steg ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-secondary-500 italic">{nb.noSteps}</p>
          )}
        </section>

        {/* Actions */}
        <div className="flex gap-3">
          <Link href={`/oppskrift/${id}/rediger`} className="flex-1">
            <Button variant="outline" className="w-full">
              <Pencil className="w-4 h-4 mr-2" />
              {nb.edit}
            </Button>
          </Link>
          <Button
            variant="danger"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Delete confirmation modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Slett oppskrift"
        >
          <div className="p-6">
            <p className="text-secondary-700 mb-6">{nb.confirm.deleteRecipe}</p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1"
              >
                {nb.cancel}
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                isLoading={isDeleting}
                className="flex-1"
              >
                {nb.delete}
              </Button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  )
}
