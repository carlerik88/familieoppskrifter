import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { FAMILY_MEMBERS, type FamilyMember } from '@/types'

// PUT /api/recipes/[id]/rating - Update or create a rating
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { person, value } = body

    // Validate person
    if (!person || !FAMILY_MEMBERS.includes(person as FamilyMember)) {
      return NextResponse.json(
        { error: 'Ugyldig person' },
        { status: 400 }
      )
    }

    // Validate value
    if (typeof value !== 'number' || value < 1 || value > 5) {
      return NextResponse.json(
        { error: 'Vurdering må være mellom 1 og 5' },
        { status: 400 }
      )
    }

    // Check if recipe exists
    const recipe = await prisma.recipe.findUnique({ where: { id } })
    if (!recipe) {
      return NextResponse.json(
        { error: 'Oppskriften ble ikke funnet' },
        { status: 404 }
      )
    }

    // Upsert rating
    const rating = await prisma.rating.upsert({
      where: {
        recipeId_person: {
          recipeId: id,
          person,
        },
      },
      update: {
        value,
      },
      create: {
        recipeId: id,
        person,
        value,
      },
    })

    return NextResponse.json(rating)
  } catch (error) {
    console.error('Error updating rating:', error)
    return NextResponse.json(
      { error: 'Kunne ikke oppdatere vurderingen' },
      { status: 500 }
    )
  }
}

// DELETE /api/recipes/[id]/rating - Delete a rating
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const person = searchParams.get('person')

    if (!person) {
      return NextResponse.json(
        { error: 'Person er påkrevd' },
        { status: 400 }
      )
    }

    // Delete the rating
    await prisma.rating.delete({
      where: {
        recipeId_person: {
          recipeId: id,
          person,
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting rating:', error)
    return NextResponse.json(
      { error: 'Kunne ikke slette vurderingen' },
      { status: 500 }
    )
  }
}
