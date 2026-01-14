'use client'

import { cn } from '@/lib/utils'
import { Star } from 'lucide-react'
import { useState } from 'react'

interface StarRatingProps {
  value: number | null
  onChange?: (value: number) => void
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  label?: string
}

export default function StarRating({
  value,
  onChange,
  readonly = false,
  size = 'md',
  showValue = false,
  label,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null)

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  const displayValue = hoverValue ?? value ?? 0

  return (
    <div className="flex items-center gap-2">
      {label && (
        <span className="text-sm text-secondary-600 min-w-[80px]">{label}</span>
      )}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readonly && setHoverValue(star)}
            onMouseLeave={() => setHoverValue(null)}
            className={cn(
              'star-rating',
              !readonly && 'cursor-pointer hover:scale-110',
              readonly && 'cursor-default'
            )}
            aria-label={`${star} stjerner`}
          >
            <Star
              className={cn(
                sizes[size],
                star <= displayValue
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-secondary-200 text-secondary-200'
              )}
            />
          </button>
        ))}
      </div>
      {showValue && value !== null && (
        <span className="text-sm text-secondary-600 ml-1">
          ({value.toFixed(1)})
        </span>
      )}
    </div>
  )
}

// Compact rating display for cards
interface RatingBadgeProps {
  value: number | null
  size?: 'sm' | 'md'
}

export function RatingBadge({ value, size = 'sm' }: RatingBadgeProps) {
  if (value === null) return null

  return (
    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
      <Star className={cn('fill-amber-400 text-amber-400', size === 'sm' ? 'w-3 h-3' : 'w-4 h-4')} />
      <span className={cn('font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}>
        {value.toFixed(1)}
      </span>
    </div>
  )
}

// Mini rating dots for individual family members
interface FamilyRatingDotsProps {
  ratings: Array<{ person: string; value: number }>
}

export function FamilyRatingDots({ ratings }: FamilyRatingDotsProps) {
  const members = ['CarlErik', 'Vilde', 'Lotte', 'Tobias']
  const ratingMap = new Map(ratings.map(r => [r.person, r.value]))

  return (
    <div className="flex items-center gap-1">
      {members.map((member) => {
        const rating = ratingMap.get(member)
        const initial = member === 'CarlErik' ? 'C' : member[0]

        return (
          <div
            key={member}
            className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold',
              rating
                ? 'bg-primary-100 text-primary-700'
                : 'bg-secondary-100 text-secondary-400'
            )}
            title={`${member}: ${rating ?? 'Ikke vurdert'}`}
          >
            {initial}
          </div>
        )
      })}
    </div>
  )
}
