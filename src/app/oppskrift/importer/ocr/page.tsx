'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import type { Ingredient } from '@/types'
import Header from '@/components/Header'
import RecipeForm from '@/components/RecipeForm'
import Button from '@/components/ui/Button'
import { Camera, Upload, Loader2, CheckCircle, AlertCircle, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface OCRResult {
  rawText: string
  title: string
  ingredients: Array<{ text: string; parsed: Ingredient }>
  steps: string[]
}

export default function ImportOCRPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null)
  const [uploadedImagePath, setUploadedImagePath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [progress, setProgress] = useState(0)

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setOcrResult(null)
      setError(null)

      // Create preview URL
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  // Handle OCR processing
  const handleProcess = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setError(null)
    setProgress(0)

    try {
      // First, upload the image
      const uploadFormData = new FormData()
      uploadFormData.append('file', selectedFile)

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      })

      if (uploadResponse.ok) {
        const { url } = await uploadResponse.json()
        setUploadedImagePath(url)
      }

      setProgress(30)

      // Then, process with OCR
      const ocrFormData = new FormData()
      ocrFormData.append('image', selectedFile)

      const ocrResponse = await fetch('/api/ocr', {
        method: 'POST',
        body: ocrFormData,
      })

      setProgress(80)

      if (!ocrResponse.ok) {
        const errorData = await ocrResponse.json()
        throw new Error(errorData.error || 'OCR feilet')
      }

      const data = await ocrResponse.json()
      setOcrResult(data)
      setProgress(100)
    } catch (err) {
      setError(err instanceof Error ? err.message : nb.validation.ocrFailed)
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle save
  const handleSave = async (data: unknown) => {
    setIsSaving(true)
    setError(null)

    try {
      const recipeData = data as Record<string, unknown>

      // Add the uploaded image if available
      if (uploadedImagePath && !recipeData.mainImagePath) {
        recipeData.mainImagePath = uploadedImagePath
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

  // Convert OCR result to form format
  const formData = ocrResult ? {
    title: ocrResult.title,
    mainImagePath: uploadedImagePath || '',
    ingredients: ocrResult.ingredients.map((ing) => ({
      ...ing.parsed,
      name: ing.parsed.name || ing.text,
      originalText: ing.text,
    })),
    steps: ocrResult.steps.map((text, index) => ({ stepNumber: index + 1, text })),
  } : undefined

  // Reset and try again
  const handleReset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setOcrResult(null)
    setError(null)
    setProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header showBack backHref="/oppskrift/ny" title={nb.importFromPhoto} />

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Upload form */}
        {!ocrResult && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100 mb-6">
            <h2 className="text-lg font-semibold text-secondary-900 mb-4">
              {nb.importFromPhoto}
            </h2>

            <p className="text-secondary-600 mb-4">
              Ta et bilde av en oppskrift fra en bok eller et blad, så vil vi prøve å lese teksten automatisk.
            </p>

            {/* File input */}
            {!selectedFile ? (
              <div className="space-y-4">
                <label className="block cursor-pointer">
                  <div className="aspect-video rounded-xl border-2 border-dashed border-secondary-300 bg-secondary-50 flex flex-col items-center justify-center gap-3 hover:border-primary-400 transition-colors">
                    <div className="flex gap-4">
                      <div className="p-4 bg-primary-100 rounded-full">
                        <Camera className="w-8 h-8 text-primary-600" />
                      </div>
                      <div className="p-4 bg-secondary-100 rounded-full">
                        <Upload className="w-8 h-8 text-secondary-600" />
                      </div>
                    </div>
                    <span className="text-secondary-600">{nb.takePhotoOrUpload}</span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Preview */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary-100">
                  {previewUrl && (
                    <Image
                      src={previewUrl}
                      alt="Forhåndsvisning"
                      fill
                      className="object-contain"
                    />
                  )}
                </div>

                {/* Progress bar */}
                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-secondary-600">{nb.ocrProcessing}</span>
                      <span className="text-secondary-500">{progress}%</span>
                    </div>
                    <div className="h-2 bg-secondary-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-2 text-red-600 text-sm">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={isProcessing}
                    className="flex-1"
                  >
                    Velg annet bilde
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleProcess}
                    isLoading={isProcessing}
                    className="flex-1"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Leser tekst...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 mr-2" />
                        {nb.importAndReview}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-secondary-100">
              <h3 className="font-medium text-secondary-800 mb-2">Tips for bedre resultat:</h3>
              <ul className="text-sm text-secondary-600 space-y-1">
                <li>• God belysning uten skygger</li>
                <li>• Hold siden flat og rett</li>
                <li>• Fokuser på oppskriftteksten</li>
                <li>• Unngå refleksjoner fra blankpapir</li>
                <li>• Imperial-mål konverteres automatisk til metrisk</li>
              </ul>
            </div>
          </div>
        )}

        {/* OCR result - show form for review */}
        {ocrResult && (
          <>
            <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-6 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">OCR fullført!</p>
                <p className="text-sm">
                  Gjennomgå og korriger teksten under før du lagrer.
                  OCR kan gjøre feil, så sjekk nøye.
                </p>
              </div>
            </div>

            {/* Show raw OCR text for reference */}
            <details className="bg-secondary-50 rounded-xl p-4 mb-6">
              <summary className="cursor-pointer text-secondary-700 font-medium">
                Vis rå OCR-tekst
              </summary>
              <pre className="mt-3 text-xs text-secondary-600 whitespace-pre-wrap overflow-x-auto">
                {ocrResult.rawText}
              </pre>
            </details>

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6">
                {error}
              </div>
            )}

            <RecipeForm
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
