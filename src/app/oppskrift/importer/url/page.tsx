'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import type { Ingredient } from '@/types'
import Header from '@/components/Header'
import RecipeForm from '@/components/RecipeForm'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Link2, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface ImportedData {
  title: string
  description?: string
  servings?: number
  ingredients: Array<{ text: string; parsed: Ingredient }>
  steps: string[]
  imageUrl?: string
  sourceUrl: string
  sourceName?: string
}

export default function ImportUrlPage() {
  const router = useRouter()

  const [url, setUrl] = useState('')
  const [isImporting, setIsImporting] = useState(false)
  const [importedData, setImportedData] = useState<ImportedData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [downloadedImagePath, setDownloadedImagePath] = useState<string | null>(null)

  // Handle URL import
  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsImporting(true)
    setError(null)
    setImportedData(null)
    setDownloadedImagePath(null)

    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Import feilet')
      }

      const data = await response.json()

      // Try to download the image before showing the form
      let imagePath: string | null = null
      if (data.imageUrl) {
        try {
          const imgResponse = await fetch('/api/upload', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: data.imageUrl }),
          })
          if (imgResponse.ok) {
            const { url: localImageUrl } = await imgResponse.json()
            imagePath = localImageUrl
          }
        } catch {
          // Image download failed, continue without it
        }
      }

      // Set both states together so form renders with complete data
      setDownloadedImagePath(imagePath)
      setImportedData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : nb.validation.importFailed)
    } finally {
      setIsImporting(false)
    }
  }

  // Handle save
  const handleSave = async (data: unknown) => {
    setIsSaving(true)
    setError(null)

    try {
      const recipeData = data as Record<string, unknown>

      // Add source info
      recipeData.sourceUrl = importedData?.sourceUrl
      recipeData.sourceName = importedData?.sourceName
      if (downloadedImagePath && !recipeData.mainImagePath) {
        recipeData.mainImagePath = downloadedImagePath
      }

      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData),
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
      setIsSaving(false)
    }
  }

  // Convert imported data to form format
  const formData = importedData ? {
    title: importedData.title,
    description: importedData.description || '',
    servings: importedData.servings,
    sourceUrl: importedData.sourceUrl,
    sourceName: importedData.sourceName,
    mainImagePath: downloadedImagePath || '',
    ingredients: importedData.ingredients.map((ing) => ({
      ...ing.parsed,
      name: ing.parsed.name || ing.text,
    })),
    steps: importedData.steps.map((text, index) => ({ stepNumber: index + 1, text })),
  } : undefined

  return (
    <div className="min-h-screen bg-stone-50">
      <Header showBack backHref="/oppskrift/ny" title={nb.importFromUrl} />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* URL input form */}
        {!importedData && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              {nb.importFromUrl}
            </h2>

            <p className="text-secondary-600 mb-4">
              Lim inn URL til en oppskrift fra en matside. Vi støtter de fleste oppskriftssider som bruker Schema.org-format.
            </p>

            <form onSubmit={handleImport} className="space-y-4">
              <Input
                type="url"
                placeholder={nb.urlPlaceholder}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />

              {error && (
                <div className="flex items-start gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                isLoading={isImporting}
                className="w-full"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {nb.importing}
                  </>
                ) : (
                  <>
                    <Link2 className="w-5 h-5 mr-2" />
                    {nb.importAndReview}
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-secondary-100">
              <h3 className="font-medium text-secondary-800 mb-2">Tips:</h3>
              <ul className="text-sm text-secondary-600 space-y-1">
                <li>• Kopier den fulle URL-en fra nettleseren</li>
                <li>• Fungerer best med oppskriftssider som MatPrat, Tine, etc.</li>
                <li>• Imperial-mål konverteres automatisk til metrisk</li>
                <li>• Du kan redigere oppskriften etter import</li>
              </ul>
            </div>
          </div>
        )}

        {/* Import success - show form for review */}
        {importedData && (
          <>
            <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-6 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Import vellykket!</p>
                <p className="text-sm">
                  Gjennomgå og rediger oppskriften under før du lagrer.
                  {importedData.sourceName && ` Kilde: ${importedData.sourceName}`}
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">
                {error}
              </div>
            )}

            <RecipeForm
              key={importedData.title}
              initialData={formData}
              onSubmit={handleSave}
              isLoading={isSaving}
            />
          </>
        )}
      </main>
    </div>
  )
}
