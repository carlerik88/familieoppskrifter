'use client'

import { useState } from 'react'
import { nb } from '@/lib/strings.nb'
import { MEAL_TYPES, PROTEIN_TYPES, type MealType, type ProteinType, type FamilyMember, FAMILY_MEMBERS } from '@/types'
import Button from './ui/Button'
import Select from './ui/Select'
import Modal from './ui/Modal'
import { Filter, X, ChevronDown } from 'lucide-react'

interface FilterPanelProps {
  mealType: string | null
  protein: string | null
  sortBy: string
  sortPerson: string | null
  onMealTypeChange: (value: string | null) => void
  onProteinChange: (value: string | null) => void
  onSortByChange: (value: string) => void
  onSortPersonChange: (value: string | null) => void
  onClear: () => void
}

export default function FilterPanel({
  mealType,
  protein,
  sortBy,
  sortPerson,
  onMealTypeChange,
  onProteinChange,
  onSortByChange,
  onSortPersonChange,
  onClear,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  const hasFilters = mealType || protein

  const mealTypeOptions = [
    { value: '', label: nb.all },
    ...MEAL_TYPES.map((type) => ({
      value: type,
      label: nb.mealTypes[type] || type,
    })),
  ]

  const proteinOptions = [
    { value: '', label: nb.all },
    ...PROTEIN_TYPES.map((type) => ({
      value: type,
      label: nb.proteinTypes[type] || type,
    })),
  ]

  const sortOptions = [
    { value: 'newest', label: nb.sortOptions.newest },
    { value: 'highestAverage', label: nb.sortOptions.highestAverage },
    { value: 'bestForPerson', label: nb.sortOptions.bestForPerson },
    { value: 'alphabetical', label: nb.sortOptions.alphabetical },
    { value: 'random', label: nb.sortOptions.random },
  ]

  const personOptions = [
    { value: '', label: nb.all },
    ...FAMILY_MEMBERS.map((member) => ({
      value: member,
      label: nb.familyMembers[member] || member,
    })),
  ]

  return (
    <>
      {/* Filter button */}
      <Button
        variant={hasFilters ? 'primary' : 'outline'}
        onClick={() => setIsOpen(true)}
        className="relative"
      >
        <Filter className="w-5 h-5 mr-2" />
        {nb.filters}
        {hasFilters && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-primary-600 text-xs font-bold rounded-full flex items-center justify-center shadow">
            {(mealType ? 1 : 0) + (protein ? 1 : 0)}
          </span>
        )}
      </Button>

      {/* Filter modal */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={nb.filters}
        size="md"
      >
        <div className="p-6 space-y-6">
          {/* Meal type filter */}
          <Select
            label={nb.mealType}
            options={mealTypeOptions}
            value={mealType || ''}
            onChange={(e) => onMealTypeChange(e.target.value || null)}
          />

          {/* Protein filter */}
          <Select
            label={nb.protein}
            options={proteinOptions}
            value={protein || ''}
            onChange={(e) => onProteinChange(e.target.value || null)}
          />

          {/* Sort options */}
          <Select
            label={nb.sortBy}
            options={sortOptions}
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
          />

          {/* Person filter for "best for person" sort */}
          {sortBy === 'bestForPerson' && (
            <Select
              label="Person"
              options={personOptions}
              value={sortPerson || ''}
              onChange={(e) => onSortPersonChange(e.target.value || null)}
            />
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            {hasFilters && (
              <Button
                variant="outline"
                onClick={() => {
                  onClear()
                  setIsOpen(false)
                }}
                className="flex-1"
              >
                <X className="w-4 h-4 mr-2" />
                {nb.clearFilters}
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              {nb.close}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}

// Quick filter chips for common selections
interface FilterChipsProps {
  mealType: string | null
  protein: string | null
  onMealTypeChange: (value: string | null) => void
  onProteinChange: (value: string | null) => void
}

export function FilterChips({
  mealType,
  protein,
  onMealTypeChange,
  onProteinChange,
}: FilterChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* Meal type chips */}
      <div className="flex flex-wrap gap-1">
        {MEAL_TYPES.slice(0, 4).map((type) => (
          <button
            key={type}
            onClick={() => onMealTypeChange(mealType === type ? null : type)}
            className={`
              px-3 py-1.5 rounded-full text-sm font-medium transition-all
              ${
                mealType === type
                  ? 'bg-blue-500 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }
            `}
          >
            {nb.mealTypes[type]}
          </button>
        ))}
      </div>

      {/* Protein chips */}
      <div className="flex flex-wrap gap-1">
        {PROTEIN_TYPES.slice(0, 4).map((type) => (
          <button
            key={type}
            onClick={() => onProteinChange(protein === type ? null : type)}
            className={`
              px-3 py-1.5 rounded-full text-sm font-medium transition-all
              ${
                protein === type
                  ? 'bg-green-500 text-white'
                  : 'bg-green-50 text-green-700 hover:bg-green-100'
              }
            `}
          >
            {nb.proteinTypes[type]}
          </button>
        ))}
      </div>
    </div>
  )
}
