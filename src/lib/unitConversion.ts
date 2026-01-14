// Unit conversion utilities for imperial to metric
// All conversions follow Norwegian kitchen conventions

import type { MetricUnit, Ingredient } from '@/types'

// Conversion factors
const CONVERSIONS = {
  // Volume conversions to ml
  cup: 236.6,    // US cup
  cups: 236.6,
  tbsp: 14.8,    // tablespoon
  tablespoon: 14.8,
  tablespoons: 14.8,
  tsp: 4.9,      // teaspoon
  teaspoon: 4.9,
  teaspoons: 4.9,
  'fl oz': 29.6,
  'fluid ounce': 29.6,
  'fluid ounces': 29.6,
  floz: 29.6,

  // Weight conversions to grams
  oz: 28.35,
  ounce: 28.35,
  ounces: 28.35,
  lb: 453.6,
  lbs: 453.6,
  pound: 453.6,
  pounds: 453.6,
} as const

// Patterns for detecting imperial units
const IMPERIAL_PATTERNS = {
  volume: /(\d+\.?\d*)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|fl\.?\s*oz|fluid\s*ounces?|floz)/gi,
  weight: /(\d+\.?\d*)\s*(oz|ounces?|lbs?|pounds?)/gi,
  temperature: /(\d+)\s*°?\s*F\b/gi,
}

// Round to sensible cooking values
export function roundForCooking(value: number, unit: string): number {
  if (unit === 'ml' || unit === 'g') {
    if (value > 50) {
      return Math.round(value / 5) * 5
    }
    return Math.round(value)
  }
  if (unit === 'dl') {
    return Math.round(value * 10) / 10 // 1 decimal
  }
  if (unit === 'kg' || unit === 'l') {
    return Math.round(value * 100) / 100 // 2 decimals
  }
  return Math.round(value * 10) / 10
}

// Convert Fahrenheit to Celsius
export function fahrenheitToCelsius(f: number): number {
  return Math.round((f - 32) * 5 / 9)
}

// Convert volume units to metric
export function convertVolumeToMetric(value: number, unit: string): { quantity: number; unit: MetricUnit } {
  const lowerUnit = unit.toLowerCase().replace(/\s+/g, ' ').trim()
  const conversionFactor = CONVERSIONS[lowerUnit as keyof typeof CONVERSIONS]

  if (!conversionFactor) {
    return { quantity: value, unit: 'ml' }
  }

  const ml = value * conversionFactor

  // Convert to most appropriate unit
  if (ml >= 1000) {
    return { quantity: roundForCooking(ml / 1000, 'l'), unit: 'l' }
  }
  if (ml >= 100) {
    return { quantity: roundForCooking(ml / 100, 'dl'), unit: 'dl' }
  }
  return { quantity: roundForCooking(ml, 'ml'), unit: 'ml' }
}

// Convert weight units to metric
export function convertWeightToMetric(value: number, unit: string): { quantity: number; unit: MetricUnit } {
  const lowerUnit = unit.toLowerCase().replace(/\s+/g, '').trim()
  const conversionFactor = CONVERSIONS[lowerUnit as keyof typeof CONVERSIONS]

  if (!conversionFactor) {
    return { quantity: value, unit: 'g' }
  }

  const grams = value * conversionFactor

  // Convert to most appropriate unit
  if (grams >= 1000) {
    return { quantity: roundForCooking(grams / 1000, 'kg'), unit: 'kg' }
  }
  return { quantity: roundForCooking(grams, 'g'), unit: 'g' }
}

// Check if a unit is imperial
export function isImperialUnit(unit: string): boolean {
  const lower = unit.toLowerCase().trim()
  return Object.keys(CONVERSIONS).some(key =>
    lower === key || lower.includes(key)
  )
}

// Parse an ingredient line and convert to metric if needed
export function parseIngredientLine(line: string): Ingredient {
  const originalText = line.trim()
  let workingText = originalText
  let notes: string | undefined

  // Common Norwegian abbreviations mapping
  const norwegianUnits: Record<string, MetricUnit> = {
    'ts': 'ts',
    'teskje': 'ts',
    'teskjeer': 'ts',
    'ss': 'ss',
    'spiseskje': 'ss',
    'spiseskjeer': 'ss',
    'stk': 'stk',
    'stykk': 'stk',
    'stykker': 'stk',
    'g': 'g',
    'gram': 'g',
    'kg': 'kg',
    'kilo': 'kg',
    'kilogram': 'kg',
    'ml': 'ml',
    'milliliter': 'ml',
    'dl': 'dl',
    'desiliter': 'dl',
    'l': 'l',
    'liter': 'l',
    'klype': 'klype',
    'cm': 'cm',
    'etter smak': 'etterSmak',
  }

  // Try to detect imperial and convert
  let hasImperial = false
  let convertedQuantity: number | null = null
  let convertedUnit: MetricUnit = ''

  // Check for volume imperial units
  const volumeMatch = workingText.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|fl\.?\s*oz|fluid\s*ounces?)\b/i)
  if (volumeMatch) {
    hasImperial = true
    const quantity = parseFraction(volumeMatch[1])
    const result = convertVolumeToMetric(quantity, volumeMatch[2])
    convertedQuantity = result.quantity
    convertedUnit = result.unit
    notes = `(konvertert fra ${volumeMatch[1]} ${volumeMatch[2]})`
    workingText = workingText.replace(volumeMatch[0], '').trim()
  }

  // Check for weight imperial units
  const weightMatch = workingText.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(oz|ounces?|lbs?|pounds?)\b/i)
  if (weightMatch && !hasImperial) {
    hasImperial = true
    const quantity = parseFraction(weightMatch[1])
    const result = convertWeightToMetric(quantity, weightMatch[2])
    convertedQuantity = result.quantity
    convertedUnit = result.unit
    notes = `(konvertert fra ${weightMatch[1]} ${weightMatch[2]})`
    workingText = workingText.replace(weightMatch[0], '').trim()
  }

  // If we converted from imperial, return the result
  if (hasImperial && convertedQuantity !== null) {
    // Remove leading "of" or similar
    workingText = workingText.replace(/^(of|med)\s+/i, '').trim()
    return {
      name: workingText || 'ukjent ingrediens',
      quantity: convertedQuantity,
      unit: convertedUnit,
      notes,
      originalText,
    }
  }

  // Parse Norwegian/metric format
  // Pattern: [quantity] [unit] [name] [notes in parentheses]
  const metricPattern = /^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|\d+(?:[.,]\d+)?(?:\s*-\s*\d+(?:[.,]\d+)?)?)?\s*([a-zæøå]+)?\s+(.+)$/i
  const match = workingText.match(metricPattern)

  if (match) {
    const [, quantityStr, unitStr, rest] = match
    let quantity: number | null = null
    let unit: MetricUnit = ''
    let name = rest || ''

    if (quantityStr) {
      quantity = parseFraction(quantityStr)
    }

    if (unitStr) {
      const lowerUnit = unitStr.toLowerCase()
      if (norwegianUnits[lowerUnit]) {
        unit = norwegianUnits[lowerUnit]
      } else {
        // Not a recognized unit, it might be part of the name
        name = unitStr + ' ' + name
      }
    }

    // Extract notes in parentheses
    const notesMatch = name.match(/\(([^)]+)\)/)
    if (notesMatch) {
      notes = notesMatch[1]
      name = name.replace(notesMatch[0], '').trim()
    }

    return {
      name: name.trim(),
      quantity,
      unit,
      notes,
      originalText: originalText !== name.trim() ? originalText : undefined,
    }
  }

  // Fallback: return as-is
  return {
    name: originalText,
    quantity: null,
    unit: '',
    originalText: undefined,
  }
}

// Parse fraction strings like "1/2", "1 1/2", "1.5"
export function parseFraction(str: string): number {
  if (!str) return 0

  // Handle comma as decimal separator
  str = str.replace(',', '.')

  // Handle mixed fractions like "1 1/2"
  const mixedMatch = str.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixedMatch) {
    const whole = parseInt(mixedMatch[1], 10)
    const numerator = parseInt(mixedMatch[2], 10)
    const denominator = parseInt(mixedMatch[3], 10)
    return whole + (numerator / denominator)
  }

  // Handle simple fractions like "1/2"
  const fractionMatch = str.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (fractionMatch) {
    return parseInt(fractionMatch[1], 10) / parseInt(fractionMatch[2], 10)
  }

  // Handle decimals
  const num = parseFloat(str)
  return isNaN(num) ? 0 : num
}

// Convert temperature in a text string from F to C
export function convertTemperaturesInText(text: string): string {
  return text.replace(IMPERIAL_PATTERNS.temperature, (match, temp) => {
    const celsius = fahrenheitToCelsius(parseInt(temp, 10))
    return `${celsius}°C`
  })
}

// Format a quantity for display
export function formatQuantity(quantity: number | null | undefined): string {
  if (quantity === null || quantity === undefined) return ''

  // Handle common fractions
  const fractions: Record<number, string> = {
    0.25: '¼',
    0.33: '⅓',
    0.5: '½',
    0.67: '⅔',
    0.75: '¾',
  }

  const decimal = quantity % 1
  const whole = Math.floor(quantity)

  // Check for common fractions
  for (const [dec, frac] of Object.entries(fractions)) {
    if (Math.abs(decimal - parseFloat(dec)) < 0.05) {
      return whole > 0 ? `${whole}${frac}` : frac
    }
  }

  // Format with Norwegian locale
  return new Intl.NumberFormat('nb-NO', {
    maximumFractionDigits: 2,
  }).format(quantity)
}

// Format an ingredient for display
export function formatIngredient(ingredient: Ingredient): string {
  const parts: string[] = []

  if (ingredient.quantity !== null && ingredient.quantity !== undefined) {
    parts.push(formatQuantity(ingredient.quantity))
  }

  if (ingredient.unit && ingredient.unit !== 'etterSmak') {
    parts.push(ingredient.unit)
  }

  parts.push(ingredient.name)

  if (ingredient.unit === 'etterSmak') {
    parts.push('(etter smak)')
  }

  if (ingredient.notes) {
    parts.push(`(${ingredient.notes})`)
  }

  return parts.join(' ')
}
