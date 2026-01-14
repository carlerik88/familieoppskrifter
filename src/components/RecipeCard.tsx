'use client'

import { cn } from '@/lib/utils'
import { nb } from '@/lib/strings.nb'
import type { Recipe } from '@/types'
import { calculateAverageRating } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import Badge from './ui/Badge'
import { RatingBadge, FamilyRatingDots } from './ui/StarRating'
import { UtensilsCrossed } from 'lucide-react'

interface RecipeCardProps {
  recipe: Recipe
  className?: string
  showFamilyRatings?: boolean
}

export default function RecipeCard({ recipe, className, showFamilyRatings = true }: RecipeCardProps) {
  const avgRating = calculateAverageRating(recipe.ratings)
  const mealTypeLabel = nb.mealTypes[recipe.mealType] || recipe.mealType
  const proteinLabel = nb.proteinTypes[recipe.protein] || recipe.protein

  return (
    <Link href={`/oppskrift/${recipe.id}`} className="block">
      <article
        className={cn(
          'recipe-card bg-white rounded-2xl overflow-hidden shadow-sm border border-secondary-100',
          'hover:border-primary-200',
          className
        )}
      >
        {/* Image */}
        <div className="relative aspect-[4/3] bg-secondary-100">
          {recipe.mainImagePath ? (
            <Image
              src={recipe.mainImagePath}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 image-placeholder">
              <UtensilsCrossed className="w-12 h-12 text-secondary-300" />
            </div>
          )}

          {/* Rating badge overlay */}
          {avgRating !== null && (
            <div className="absolute top-2 right-2">
              <RatingBadge value={avgRating} />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Title */}
          <h3 className="font-semibold text-secondary-900 text-lg leading-tight mb-2 line-clamp-2">
            {recipe.title}
          </h3>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            <Badge variant="mealType" size="sm">
              {mealTypeLabel}
            </Badge>
            {recipe.protein !== 'annet' && (
              <Badge variant="protein" size="sm">
                {proteinLabel}
              </Badge>
            )}
          </div>

          {/* Family ratings */}
          {showFamilyRatings && recipe.ratings.length > 0 && (
            <FamilyRatingDots ratings={recipe.ratings} />
          )}
        </div>
      </article>
    </Link>
  )
}

// Skeleton loader for recipe card
export function RecipeCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-secondary-100">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4">
        <div className="h-6 skeleton rounded mb-2 w-3/4" />
        <div className="flex gap-1.5 mb-3">
          <div className="h-5 w-16 skeleton rounded-full" />
          <div className="h-5 w-14 skeleton rounded-full" />
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-5 h-5 skeleton rounded-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
