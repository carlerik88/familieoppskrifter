import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET /api/recipes/[id] - Get a single recipe
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const recipe = await prisma.recipe.findUnique({
      where: { id },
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
    })

    if (!recipe) {
      return NextResponse.json(
        { error: 'Oppskriften ble ikke funnet' },
        { status: 404 }
      )
    }

    return NextResponse.json(recipe)
  } catch (error) {
    console.error('Error fetching recipe:', error)
    return NextResponse.json(
      { error: 'Kunne ikke hente oppskriften' },
      { status: 500 }
    )
  }
}

// PUT /api/recipes/[id] - Update a recipe
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Check if recipe exists
    const existing = await prisma.recipe.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Oppskriften ble ikke funnet' },
        { status: 404 }
      )
    }

    // Update recipe - delete and recreate ingredients and steps
    const recipe = await prisma.$transaction(async (tx) => {
      // Delete existing ingredients and steps
      await tx.ingredient.deleteMany({ where: { recipeId: id } })
      await tx.step.deleteMany({ where: { recipeId: id } })

      // Update recipe with new data
      return tx.recipe.update({
        where: { id },
        data: {
          title: title?.trim() || existing.title,
          description: description?.trim() || null,
          mealType: mealType || existing.mealType,
          protein: protein || existing.protein,
          servings: servings ?? existing.servings,
          sourceUrl: sourceUrl ?? existing.sourceUrl,
          sourceName: sourceName ?? existing.sourceName,
          mainImagePath: mainImagePath ?? existing.mainImagePath,
          ingredients: ingredients ? {
            create: ingredients.map((ing: Record<string, unknown>, index: number) => ({
              name: ing.name as string,
              quantity: ing.quantity as number | null,
              unit: ing.unit as string || '',
              notes: ing.notes as string | null,
              originalText: ing.originalText as string | null,
              orderIndex: index,
            })),
          } : undefined,
          steps: steps ? {
            create: steps.map((step: Record<string, unknown>, index: number) => ({
              stepNumber: index + 1,
              text: typeof step === 'string' ? step : (step.text as string),
              imagePath: typeof step === 'object' ? (step.imagePath as string | null) : null,
            })),
          } : undefined,
        },
        include: {
          ingredients: true,
          steps: true,
          ratings: true,
        },
      })
    })

    return NextResponse.json(recipe)
  } catch (error) {
    console.error('Error updating recipe:', error)
    return NextResponse.json(
      { error: 'Kunne ikke oppdatere oppskriften' },
      { status: 500 }
    )
  }
}

// DELETE /api/recipes/[id] - Delete a recipe
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if recipe exists
    const existing = await prisma.recipe.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Oppskriften ble ikke funnet' },
        { status: 404 }
      )
    }

    // Delete recipe (cascade will handle relations)
    await prisma.recipe.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting recipe:', error)
    return NextResponse.json(
      { error: 'Kunne ikke slette oppskriften' },
      { status: 500 }
    )
  }
}
