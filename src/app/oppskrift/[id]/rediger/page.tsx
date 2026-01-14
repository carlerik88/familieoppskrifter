'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import type { Recipe } from '@/types'
import Header from '@/components/Header'
import RecipeForm from '@/components/RecipeForm'
import { UtensilsCrossed } from 'lucide-react'

export default function EditRecipePage() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  // Handle save
  const handleSave = async (data: unknown) => {
    setIsSaving(true)
    setError(null)

    try {
      const response = await fetch(`/api/recipes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save')
      }

      router.push(`/oppskrift/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : nb.validation.saveFailed)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Header showBack title={nb.edit} />
        <main className="container mx-auto px-4 py-6 max-w-2xl">
          <div className="animate-pulse space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 space-y-4">
                <div className="h-6 bg-secondary-200 rounded w-1/4" />
                <div className="h-12 bg-secondary-200 rounded" />
                <div className="h-12 bg-secondary-200 rounded" />
              </div>
            ))}
          </div>
        </main>
      </div>
    )
  }

  if (error && !recipe) {
    return (
      <div className="min-h-screen bg-stone-50">
        <Header showBack />
        <main className="container mx-auto px-4 py-6 max-w-2xl">
          <div className="text-center py-12">
            <UtensilsCrossed className="w-16 h-16 text-secondary-300 mx-auto mb-4" />
            <p className="text-secondary-600">{error}</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header showBack backHref={`/oppskrift/${id}`} title={`${nb.edit}: ${recipe?.title || ''}`} />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {recipe && (
          <RecipeForm
            initialData={recipe}
            onSubmit={handleSave}
            isLoading={isSaving}
          />
        )}
      </main>
    </div>
  )
}
