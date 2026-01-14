// Type definitions for Familieoppskrifter

export type MealType = 'middag' | 'lunsj' | 'frokost' | 'dessert' | 'snacks' | 'annet'

export type ProteinType = 'fisk' | 'kylling' | 'kjott' | 'vegetar' | 'vegansk' | 'egg' | 'sjomat' | 'annet'

export type MetricUnit = 'g' | 'kg' | 'ml' | 'dl' | 'l' | 'ts' | 'ss' | 'stk' | 'klype' | 'cm' | 'etterSmak' | ''

export type FamilyMember = 'CarlErik' | 'Vilde' | 'Lotte' | 'Tobias'

export const FAMILY_MEMBERS: FamilyMember[] = ['CarlErik', 'Vilde', 'Lotte', 'Tobias']

export const MEAL_TYPES: MealType[] = ['middag', 'lunsj', 'frokost', 'dessert', 'snacks', 'annet']

export const PROTEIN_TYPES: ProteinType[] = ['fisk', 'kylling', 'kjott', 'vegetar', 'vegansk', 'egg', 'sjomat', 'annet']

export const METRIC_UNITS: MetricUnit[] = ['g', 'kg', 'ml', 'dl', 'l', 'ts', 'ss', 'stk', 'klype', 'cm', 'etterSmak', '']

export interface Ingredient {
  id?: string
  name: string
  quantity: number | null
  unit: MetricUnit | string
  notes?: string | null
  originalText?: string | null
  orderIndex?: number
}

export interface Step {
  id?: string
  stepNumber: number
  text: string
  imagePath?: string | null
}

export interface Rating {
  id?: string
  person: FamilyMember
  value: number
  updatedAt?: Date
}

export interface RecipeImage {
  id?: string
  imagePath: string
  caption?: string | null
  orderIndex?: number
}

export interface Recipe {
  id: string
  title: string
  description?: string | null
  mealType: MealType | string
  protein: ProteinType | string
  servings?: number | null
  sourceUrl?: string | null
  sourceName?: string | null
  mainImagePath?: string | null
  createdAt: Date
  updatedAt: Date
  ingredients: Ingredient[]
  steps: Step[]
  ratings: Rating[]
  images?: RecipeImage[]
}

export interface RecipeWithAvgRating extends Recipe {
  avgRating: number | null
}

export interface RecipeFilters {
  mealType?: MealType | string | null
  protein?: ProteinType | string | null
  search?: string | null
  sortBy?: 'highestAverage' | 'bestForPerson' | 'newest' | 'random' | 'alphabetical'
  sortPerson?: FamilyMember | null
}

export interface CreateRecipeInput {
  title: string
  description?: string | null
  mealType: string
  protein: string
  servings?: number | null
  sourceUrl?: string | null
  sourceName?: string | null
  mainImagePath?: string | null
  ingredients: Omit<Ingredient, 'id'>[]
  steps: Omit<Step, 'id'>[]
}

export interface UpdateRecipeInput extends Partial<CreateRecipeInput> {
  id: string
}

export interface ImportedRecipeData {
  title: string
  description?: string
  servings?: number
  ingredients: Array<{
    text: string
    parsed?: Ingredient
  }>
  steps: string[]
  sourceUrl?: string
  sourceName?: string
  imageUrl?: string
}
