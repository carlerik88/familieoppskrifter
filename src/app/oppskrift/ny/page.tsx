'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import Header from '@/components/Header'
import RecipeForm from '@/components/RecipeForm'
import Button from '@/components/ui/Button'
import { Link2, Camera, FileText } from 'lucide-react'
import Link from 'next/link'

export default function NewRecipePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (data: unknown) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save')
      }

      const recipe = await response.json()
      router.push(`/oppskrift/${recipe.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : nb.validation.saveFailed)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header showBack backHref="/" title={nb.addRecipe} />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Import options */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">
            Importér oppskrift
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/oppskrift/importer/url">
              <Button variant="outline" className="w-full justify-start">
                <Link2 className="w-5 h-5 mr-3 text-primary-500" />
                <div className="text-left">
                  <div className="font-medium">{nb.importFromUrl}</div>
                  <div className="text-xs text-secondary-500">Fra nettside</div>
                </div>
              </Button>
            </Link>
            <Link href="/oppskrift/importer/ocr">
              <Button variant="outline" className="w-full justify-start">
                <Camera className="w-5 h-5 mr-3 text-primary-500" />
                <div className="text-left">
                  <div className="font-medium">{nb.importFromPhoto}</div>
                  <div className="text-xs text-secondary-500">Fra bilde</div>
                </div>
              </Button>
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-secondary-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-stone-50 px-4 text-secondary-500 text-sm">
              {nb.or} skriv inn manuelt
            </span>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Manual form */}
        <RecipeForm onSubmit={handleSubmit} isLoading={isLoading} />
      </main>
    </div>
  )
}
