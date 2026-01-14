import { NextRequest, NextResponse } from 'next/server'
import Tesseract from 'tesseract.js'
import { parseIngredientLine, convertTemperaturesInText } from '@/lib/unitConversion'
import type { Ingredient } from '@/types'

interface OCRResult {
  rawText: string
  title: string
  ingredients: Array<{ text: string; parsed: Ingredient }>
  steps: string[]
}

// POST /api/ocr - Process image with OCR
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('image') as File

    if (!file) {
      return NextResponse.json(
        { error: 'Ingen bildefil mottatt' },
        { status: 400 }
      )
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Ugyldig filtype. Bruk JPG, PNG eller WebP.' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Filen er for stor. Maks 10 MB.' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Run OCR with Tesseract
    const result = await Tesseract.recognize(buffer, 'nor+eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`OCR progress: ${Math.round(m.progress * 100)}%`)
        }
      },
    })

    const rawText = result.data.text

    // Parse the OCR text into structured data
    const parsed = parseOCRText(rawText)

    return NextResponse.json({
      rawText,
      ...parsed,
    })
  } catch (error) {
    console.error('OCR error:', error)
    return NextResponse.json(
      { error: 'OCR-behandling feilet. Prøv med et tydeligere bilde.' },
      { status: 500 }
    )
  }
}

// Parse OCR text into recipe structure
function parseOCRText(text: string): Omit<OCRResult, 'rawText'> {
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0)

  let title = ''
  const ingredients: Array<{ text: string; parsed: Ingredient }> = []
  const steps: string[] = []

  let mode: 'title' | 'ingredients' | 'steps' | 'unknown' = 'title'
  let stepBuffer = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lowerLine = line.toLowerCase()

    // Detect section headers
    if (
      lowerLine.includes('ingredienser') ||
      lowerLine.includes('ingredients') ||
      lowerLine.includes('du trenger')
    ) {
      mode = 'ingredients'
      continue
    }

    if (
      lowerLine.includes('fremgangsmåte') ||
      lowerLine.includes('slik gjør du') ||
      lowerLine.includes('instructions') ||
      lowerLine.includes('method') ||
      lowerLine.includes('tilberedning')
    ) {
      if (stepBuffer) {
        steps.push(convertTemperaturesInText(stepBuffer.trim()))
        stepBuffer = ''
      }
      mode = 'steps'
      continue
    }

    // Process based on mode
    if (mode === 'title') {
      // First substantial line is likely the title
      if (line.length > 3 && !line.match(/^\d+/)) {
        title = line
        mode = 'unknown'
      }
    } else if (mode === 'ingredients') {
      // Ingredient lines are usually short with quantities
      if (line.length < 100 && (line.match(/\d/) || line.length < 50)) {
        const parsed = parseIngredientLine(line)
        ingredients.push({ text: line, parsed })
      }
    } else if (mode === 'steps') {
      // Steps might span multiple lines
      // Check if this starts a new step (number or capital letter)
      const startsNewStep = line.match(/^[\d]+[\.\):]?\s/) || line.match(/^[A-ZÆØÅ][a-zæøå]/)

      if (startsNewStep && stepBuffer) {
        steps.push(convertTemperaturesInText(stepBuffer.trim()))
        stepBuffer = line.replace(/^[\d]+[\.\):]?\s*/, '')
      } else {
        stepBuffer += (stepBuffer ? ' ' : '') + line.replace(/^[\d]+[\.\):]?\s*/, '')
      }
    } else {
      // Unknown mode - try to detect content type
      if (line.match(/^\d+[\.\)]?\s/) && line.length < 100) {
        // Looks like a numbered ingredient or step
        if (line.match(/\d+\s*(g|kg|ml|dl|l|ss|ts|stk)/i)) {
          const parsed = parseIngredientLine(line.replace(/^[\d]+[\.\)]?\s*/, ''))
          ingredients.push({ text: line, parsed })
        } else {
          mode = 'steps'
          stepBuffer = line.replace(/^[\d]+[\.\)]?\s*/, '')
        }
      } else if (line.match(/^\d/) || line.match(/\d+\s*(g|ml|dl|ss|ts|stk)/i)) {
        const parsed = parseIngredientLine(line)
        ingredients.push({ text: line, parsed })
      }
    }
  }

  // Don't forget the last step
  if (stepBuffer) {
    steps.push(convertTemperaturesInText(stepBuffer.trim()))
  }

  return {
    title: title || 'Importert oppskrift',
    ingredients,
    steps,
  }
}
