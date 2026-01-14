import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { shuffleArray, calculateAverageRating } from '@/lib/utils'
import type { Recipe, RecipeFilters } from '@/types'

// GET /api/recipes - Get all recipes with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const mealType = searchParams.get('mealType')
    const protein = searchParams.get('protein')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'newest'
    const sortPerson = searchParams.get('sortPerson')
    const limit = searchParams.get('limit')
    const random = searchParams.get('random') === 'true'

    // Build where clause
    const where: Record<string, unknown> = {}

    if (mealType && mealType !== 'alle') {
      where.mealType = mealType
    }

    if (protein && protein !== 'alle') {
      where.protein = protein
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        {
          ingredients: {
            some: {
              name: { contains: search },
            },
          },
        },
      ]
    }

    // Fetch recipes with relations
    let recipes = await prisma.recipe.findMany({
      where,
      include: {
        ingredients: {
          orderBy: { orderIndex: 'asc' },
        },
        steps: {
          orderBy: { stepNumber: 'asc' },
        },
        ratings: true,
        images: {
          orderBy: { orderIndex: 'asc' },
        },
      },
      orderBy: sortBy === 'alphabetical' ? { title: 'asc' } : { createdAt: 'desc' },
    })

    // Calculate average ratings and apply sorting
    const recipesWithRatings = recipes.map((recipe) => ({
      ...recipe,
      avgRating: calculateAverageRating(recipe.ratings),
    }))

    // Sort based on sortBy parameter
    let sortedRecipes = recipesWithRatings
    if (sortBy === 'highestAverage') {
      sortedRecipes.sort((a, b) => {
        if (a.avgRating === null && b.avgRating === null) return 0
        if (a.avgRating === null) return 1
        if (b.avgRating === null) return -1
        return b.avgRating - a.avgRating
      })
    } else if (sortBy === 'bestForPerson' && sortPerson) {
      sortedRecipes.sort((a, b) => {
        const aRating = a.ratings.find((r) => r.person === sortPerson)?.value ?? 0
        const bRating = b.ratings.find((r) => r.person === sortPerson)?.value ?? 0
        return bRating - aRating
      })
    } else if (sortBy === 'random' || random) {
      sortedRecipes = shuffleArray(recipesWithRatings)
    }

    // Apply limit
    let result = sortedRecipes
    if (limit) {
      result = sortedRecipes.slice(0, parseInt(limit, 10))
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching recipes:', error)
    return NextResponse.json(
      { error: 'Kunne ikke hente oppskrifter' },
      { status: 500 }
    )
  }
}

// POST /api/recipes - Create a new recipe
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      description,
      mealType,
      protein,
      servings,
      sourceUrl,
      sourceName,
      mainImagePath,
      ingredients,
      steps,
    } = body

    // Validate required fields
    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: 'Tittel er påkrevd' },
        { status: 400 }
      )
    }

    if (!ingredients || ingredients.length === 0) {
      return NextResponse.json(
        { error: 'Legg til minst én ingrediens' },
        { status: 400 }
      )
    }

    if (!steps || steps.length === 0) {
      return NextResponse.json(
        { error: 'Legg til minst ett steg' },
        { status: 400 }
      )
    }

    // Create the recipe with all relations
    const recipe = await prisma.recipe.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        mealType: mealType || 'annet',
        protein: protein || 'annet',
        servings: servings || null,
        sourceUrl: sourceUrl || null,
        sourceName: sourceName || null,
        mainImagePath: mainImagePath || null,
        ingredients: {
          create: ingredients.map((ing: Record<string, unknown>, index: number) => ({
            name: ing.name as string,
            quantity: ing.quantity as number | null,
            unit: ing.unit as string || '',
            notes: ing.notes as string | null,
            originalText: ing.originalText as string | null,
            orderIndex: index,
          })),
        },
        steps: {
          create: steps.map((step: Record<string, unknown>, index: number) => ({
            stepNumber: index + 1,
            text: typeof step === 'string' ? step : (step.text as string),
            imagePath: typeof step === 'object' ? (step.imagePath as string | null) : null,
          })),
        },
      },
      include: {
        ingredients: true,
        steps: true,
        ratings: true,
      },
    })

    return NextResponse.json(recipe, { status: 201 })
  } catch (error) {
    console.error('Error creating recipe:', error)
    return NextResponse.json(
      { error: 'Kunne ikke lagre oppskriften' },
      { status: 500 }
    )
  }
}
