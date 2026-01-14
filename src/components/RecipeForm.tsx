'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import { MEAL_TYPES, PROTEIN_TYPES, METRIC_UNITS, type Ingredient, type Step, type Recipe } from '@/types'
import Button from './ui/Button'
import Input from './ui/Input'
import Select from './ui/Select'
import TextArea from './ui/TextArea'
import { Plus, Trash2, GripVertical, Upload, X, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface RecipeFormProps {
  initialData?: Partial<Recipe>
  onSubmit?: (data: unknown) => Promise<void>
  isLoading?: boolean
}

interface FormIngredient extends Omit<Ingredient, 'id'> {
  tempId: string
}

interface FormStep {
  tempId: string
  text: string
  imagePath?: string | null
}

export default function RecipeForm({ initialData, onSubmit, isLoading = false }: RecipeFormProps) {
  const router = useRouter()

  // Form state
  const [title, setTitle] = useState(initialData?.title || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [mealType, setMealType] = useState(initialData?.mealType || 'middag')
  const [protein, setProtein] = useState(initialData?.protein || 'annet')
  const [servings, setServings] = useState(initialData?.servings?.toString() || '')
  const [mainImage, setMainImage] = useState(initialData?.mainImagePath || '')

  // Initialize ingredients from initialData or empty
  const [ingredients, setIngredients] = useState<FormIngredient[]>(() => {
    if (initialData?.ingredients && initialData.ingredients.length > 0) {
      return initialData.ingredients.map((ing, i) => ({
        tempId: `ing-${i}`,
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit || '',
        notes: ing.notes || '',
        originalText: ing.originalText || '',
      }))
    }
    return [{ tempId: 'ing-0', name: '', quantity: null, unit: '', notes: '' }]
  })

  // Initialize steps from initialData or empty
  const [steps, setSteps] = useState<FormStep[]>(() => {
    if (initialData?.steps && initialData.steps.length > 0) {
      return initialData.steps.map((step, i) => ({
        tempId: `step-${i}`,
        text: step.text,
        imagePath: step.imagePath || null,
      }))
    }
    return [{ tempId: 'step-0', text: '' }]
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isUploading, setIsUploading] = useState(false)

  // Options for dropdowns
  const mealTypeOptions = MEAL_TYPES.map((type) => ({
    value: type,
    label: nb.mealTypes[type] || type,
  }))

  const proteinOptions = PROTEIN_TYPES.map((type) => ({
    value: type,
    label: nb.proteinTypes[type] || type,
  }))

  const unitOptions = [
    { value: '', label: nb.unitLabels.none },
    ...METRIC_UNITS.filter(u => u !== '').map((unit) => ({
      value: unit,
      label: unit,
    })),
  ]

  // Image upload handler
  const handleImageUpload = useCallback(async (file: File, type: 'main' | 'step', stepIndex?: number) => {
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Upload failed')
      }

      const { url } = await response.json()

      if (type === 'main') {
        setMainImage(url)
      } else if (type === 'step' && stepIndex !== undefined) {
        setSteps((prev) =>
          prev.map((s, i) => (i === stepIndex ? { ...s, imagePath: url } : s))
        )
      }
    } catch (error) {
      console.error('Upload error:', error)
      setErrors((prev) => ({ ...prev, upload: nb.validation.uploadFailed }))
    } finally {
      setIsUploading(false)
    }
  }, [])

  // Ingredient handlers
  const addIngredient = () => {
    setIngredients((prev) => [
      ...prev,
      { tempId: `ing-${Date.now()}`, name: '', quantity: null, unit: '', notes: '' },
    ])
  }

  const removeIngredient = (tempId: string) => {
    if (ingredients.length > 1) {
      setIngredients((prev) => prev.filter((ing) => ing.tempId !== tempId))
    }
  }

  const updateIngredient = (tempId: string, field: keyof FormIngredient, value: unknown) => {
    setIngredients((prev) =>
      prev.map((ing) =>
        ing.tempId === tempId ? { ...ing, [field]: value } : ing
      )
    )
  }

  // Step handlers
  const addStep = () => {
    setSteps((prev) => [...prev, { tempId: `step-${Date.now()}`, text: '' }])
  }

  const removeStep = (tempId: string) => {
    if (steps.length > 1) {
      setSteps((prev) => prev.filter((step) => step.tempId !== tempId))
    }
  }

  const updateStep = (tempId: string, text: string) => {
    setSteps((prev) =>
      prev.map((step) => (step.tempId === tempId ? { ...step, text } : step))
    )
  }

  // Validate form
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = nb.validation.titleRequired
    }

    const validIngredients = ingredients.filter((ing) => ing.name.trim())
    if (validIngredients.length === 0) {
      newErrors.ingredients = nb.validation.atLeastOneIngredient
    }

    const validSteps = steps.filter((step) => step.text.trim())
    if (validSteps.length === 0) {
      newErrors.steps = nb.validation.atLeastOneStep
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    const data = {
      title: title.trim(),
      description: description.trim() || null,
      mealType,
      protein,
      servings: servings ? parseInt(servings, 10) : null,
      mainImagePath: mainImage || null,
      ingredients: ingredients
        .filter((ing) => ing.name.trim())
        .map((ing, index) => ({
          name: ing.name.trim(),
          quantity: ing.quantity,
          unit: ing.unit,
          notes: ing.notes?.trim() || null,
          originalText: ing.originalText || null,
          orderIndex: index,
        })),
      steps: steps
        .filter((step) => step.text.trim())
        .map((step) => ({
          text: step.text.trim(),
          imagePath: step.imagePath || null,
        })),
    }

    if (onSubmit) {
      await onSubmit(data)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic info */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Grunnleggende info</h2>

        <div className="space-y-4">
          <Input
            label={nb.title}
            placeholder={nb.titlePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            required
          />

          <TextArea
            label={`${nb.description} ${nb.optional}`}
            placeholder={nb.descriptionPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label={nb.mealType}
              options={mealTypeOptions}
              value={mealType}
              onChange={(e) => setMealType(e.target.value)}
            />

            <Select
              label={nb.protein}
              options={proteinOptions}
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
            />
          </div>

          <Input
            label={`${nb.servings} ${nb.optional}`}
            type="number"
            min="1"
            max="100"
            placeholder={nb.servingsPlaceholder}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
          />
        </div>
      </section>

      {/* Main image */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">{nb.mainImage}</h2>

        {mainImage ? (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary-100">
            <Image
              src={mainImage}
              alt="Hovedbilde"
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => setMainImage('')}
              className="absolute top-2 right-2 p-2 bg-white/90 rounded-full shadow hover:bg-white"
            >
              <X className="w-5 h-5 text-secondary-600" />
            </button>
          </div>
        ) : (
          <label className="block cursor-pointer">
            <div className="aspect-video rounded-xl border-2 border-dashed border-secondary-300 bg-secondary-50 flex flex-col items-center justify-center gap-3 hover:border-primary-400 transition-colors">
              <Upload className="w-10 h-10 text-secondary-400" />
              <span className="text-secondary-600">{nb.uploadImage}</span>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleImageUpload(file, 'main')
              }}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        )}
        {errors.upload && <p className="mt-2 text-sm text-red-600">{errors.upload}</p>}
      </section>

      {/* Ingredients */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">{nb.ingredients}</h2>

        <div className="space-y-3">
          {ingredients.map((ing, index) => (
            <div key={ing.tempId} className="flex items-start gap-2">
              <div className="flex items-center pt-3 text-secondary-400">
                <GripVertical className="w-5 h-5" />
              </div>

              <div className="flex-1 grid grid-cols-12 gap-2">
                <Input
                  placeholder="Mengde"
                  type="number"
                  step="any"
                  min="0"
                  value={ing.quantity ?? ''}
                  onChange={(e) =>
                    updateIngredient(
                      ing.tempId,
                      'quantity',
                      e.target.value ? parseFloat(e.target.value) : null
                    )
                  }
                  className="col-span-3"
                />

                <Select
                  options={unitOptions}
                  value={ing.unit}
                  onChange={(e) => updateIngredient(ing.tempId, 'unit', e.target.value)}
                  className="col-span-3"
                />

                <Input
                  placeholder={nb.ingredientName}
                  value={ing.name}
                  onChange={(e) => updateIngredient(ing.tempId, 'name', e.target.value)}
                  className="col-span-6"
                />
              </div>

              <button
                type="button"
                onClick={() => removeIngredient(ing.tempId)}
                className="p-3 text-secondary-400 hover:text-red-500 transition-colors"
                disabled={ingredients.length === 1}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {errors.ingredients && (
          <p className="mt-2 text-sm text-red-600">{errors.ingredients}</p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addIngredient}
          className="mt-4"
        >
          <Plus className="w-4 h-4 mr-2" />
          {nb.addIngredient}
        </Button>
      </section>

      {/* Steps */}
      <section className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">{nb.steps}</h2>

        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.tempId} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
                {index + 1}
              </div>

              <div className="flex-1 space-y-2">
                <TextArea
                  placeholder={nb.stepPlaceholder}
                  value={step.text}
                  onChange={(e) => updateStep(step.tempId, e.target.value)}
                  rows={3}
                />

                {/* Step image */}
                {step.imagePath ? (
                  <div className="relative w-32 h-24 rounded-lg overflow-hidden bg-secondary-100">
                    <Image
                      src={step.imagePath}
                      alt={`Steg ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSteps((prev) =>
                          prev.map((s) =>
                            s.tempId === step.tempId ? { ...s, imagePath: null } : s
                          )
                        )
                      }
                      className="absolute top-1 right-1 p-1 bg-white/90 rounded-full shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="inline-flex items-center gap-2 text-sm text-secondary-500 cursor-pointer hover:text-primary-600">
                    <ImageIcon className="w-4 h-4" />
                    Legg til bilde
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file, 'step', index)
                      }}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </label>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeStep(step.tempId)}
                className="p-2 text-secondary-400 hover:text-red-500 transition-colors"
                disabled={steps.length === 1}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {errors.steps && (
          <p className="mt-2 text-sm text-red-600">{errors.steps}</p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addStep}
          className="mt-4"
        >
          <Plus className="w-4 h-4 mr-2" />
          {nb.addStep}
        </Button>
      </section>

      {/* Submit buttons */}
      <div className="flex gap-3 sticky bottom-0 bg-stone-50 py-4 border-t border-secondary-200 -mx-4 px-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="flex-1"
        >
          {nb.cancel}
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading || isUploading}
          className="flex-1"
        >
          {nb.save}
        </Button>
      </div>
    </form>
  )
}
