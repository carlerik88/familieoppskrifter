import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import { parseIngredientLine, convertTemperaturesInText } from '@/lib/unitConversion'
import type { Ingredient } from '@/types'

// Decode HTML entities to proper Unicode characters
function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&nbsp;": " ",
    "&ndash;": "\u2013",
    "&mdash;": "\u2014",
    "&lsquo;": "\u2018",
    "&rsquo;": "\u2019",
    "&ldquo;": "\u201C",
    "&rdquo;": "\u201D",
    "&bull;": "\u2022",
    "&hellip;": "\u2026",
    // Norwegian characters
    "&aelig;": "\u00E6",
    "&AElig;": "\u00C6",
    "&oslash;": "\u00F8",
    "&Oslash;": "\u00D8",
    "&aring;": "\u00E5",
    "&Aring;": "\u00C5",
    // Other common accented characters
    "&eacute;": "\u00E9",
    "&egrave;": "\u00E8",
    "&agrave;": "\u00E0",
    "&aacute;": "\u00E1",
    "&ouml;": "\u00F6",
    "&uuml;": "\u00FC",
    "&auml;": "\u00E4",
    "&szlig;": "\u00DF",
    "&ntilde;": "\u00F1",
    "&frac12;": "\u00BD",
    "&frac14;": "\u00BC",
    "&frac34;": "\u00BE",
    "&deg;": "\u00B0",
  }

  let decoded = text
  // Replace named entities
  for (const [entity, char] of Object.entries(entities)) {
    decoded = decoded.split(entity).join(char)
  }
  // Replace numeric entities (&#123; or &#x7B;)
  decoded = decoded.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
  decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))

  return decoded
}

interface RecipeData {
  title: string
  description?: string
  servings?: number
  ingredients: Array<{ text: string; parsed: Ingredient }>
  steps: string[]
  imageUrl?: string
  sourceUrl: string
  sourceName?: string
}

// POST /api/import - Import recipe from URL
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url } = body

    if (!url) {
      return NextResponse.json(
        { error: 'URL er påkrevd' },
        { status: 400 }
      )
    }

    // Validate URL
    let parsedUrl: URL
    try {
      parsedUrl = new URL(url)
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Invalid protocol')
      }
    } catch {
      return NextResponse.json(
        { error: 'Ugyldig URL' },
        { status: 400 }
      )
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FamilieoppskrifterBot/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Kunne ikke hente siden' },
        { status: 400 }
      )
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    let recipeData: RecipeData | null = null

    // Try Schema.org JSON-LD first
    const jsonLdScripts = $('script[type="application/ld+json"]')
    for (let i = 0; i < jsonLdScripts.length; i++) {
      try {
        const jsonText = $(jsonLdScripts[i]).html()
        if (!jsonText) continue

        const json = JSON.parse(jsonText)
        const recipe = findRecipeInJsonLd(json)

        if (recipe) {
          recipeData = parseSchemaOrgRecipe(recipe, parsedUrl)
          break
        }
      } catch (e) {
        // Continue to next script
      }
    }

    // If no JSON-LD, try Apollo state extraction (common in React sites)
    if (!recipeData) {
      recipeData = extractFromApolloState($, parsedUrl)
    }

    // If no Apollo state, try heuristic extraction
    if (!recipeData) {
      recipeData = extractRecipeHeuristically($, parsedUrl)
    }

    if (!recipeData || !recipeData.title) {
      return NextResponse.json(
        { error: 'Kunne ikke finne oppskriftdata på siden' },
        { status: 400 }
      )
    }

    return NextResponse.json(recipeData)
  } catch (error) {
    console.error('Error importing recipe:', error)
    return NextResponse.json(
      { error: 'Import feilet' },
      { status: 500 }
    )
  }
}

// Find Recipe object in JSON-LD (handles @graph arrays and direct objects)
function findRecipeInJsonLd(json: unknown): Record<string, unknown> | null {
  if (!json) return null

  if (Array.isArray(json)) {
    for (const item of json) {
      const found = findRecipeInJsonLd(item)
      if (found) return found
    }
    return null
  }

  if (typeof json === 'object' && json !== null) {
    const obj = json as Record<string, unknown>

    // Check if this is a Recipe
    if (obj['@type'] === 'Recipe' || (Array.isArray(obj['@type']) && obj['@type'].includes('Recipe'))) {
      return obj
    }

    // Check @graph array
    if (obj['@graph'] && Array.isArray(obj['@graph'])) {
      return findRecipeInJsonLd(obj['@graph'])
    }
  }

  return null
}

// Parse Schema.org Recipe format
function parseSchemaOrgRecipe(recipe: Record<string, unknown>, url: URL): RecipeData {
  const title = decodeHtmlEntities((recipe.name as string) || 'Ukjent oppskrift')
  const description = recipe.description ? decodeHtmlEntities(recipe.description as string) : undefined

  // Parse servings
  let servings: number | undefined
  if (recipe.recipeYield) {
    const yieldValue = Array.isArray(recipe.recipeYield)
      ? recipe.recipeYield[0]
      : recipe.recipeYield
    const match = String(yieldValue).match(/\d+/)
    if (match) {
      servings = parseInt(match[0], 10)
    }
  }

  // Parse ingredients with conversion
  const ingredients: Array<{ text: string; parsed: Ingredient }> = []
  const rawIngredients = recipe.recipeIngredient as string[] | undefined
  if (rawIngredients && Array.isArray(rawIngredients)) {
    for (const ing of rawIngredients) {
      const text = decodeHtmlEntities(String(ing).trim())
      const parsed = parseIngredientLine(text)
      ingredients.push({ text, parsed })
    }
  }

  // Parse instructions
  const steps: string[] = []
  const instructions = recipe.recipeInstructions
  if (instructions) {
    if (typeof instructions === 'string') {
      // Single string - split by newlines or periods
      const split = instructions.split(/\n|\. /).filter(s => s.trim())
      steps.push(...split.map(s => decodeHtmlEntities(convertTemperaturesInText(s.trim()))))
    } else if (Array.isArray(instructions)) {
      for (const inst of instructions) {
        if (typeof inst === 'string') {
          steps.push(decodeHtmlEntities(convertTemperaturesInText(inst.trim())))
        } else if (typeof inst === 'object' && inst !== null) {
          const instObj = inst as Record<string, unknown>
          // HowToStep or HowToSection
          if (instObj.text) {
            steps.push(decodeHtmlEntities(convertTemperaturesInText(String(instObj.text).trim())))
          } else if (instObj.itemListElement && Array.isArray(instObj.itemListElement)) {
            for (const item of instObj.itemListElement) {
              if (typeof item === 'object' && item !== null) {
                const itemObj = item as Record<string, unknown>
                if (itemObj.text) {
                  steps.push(decodeHtmlEntities(convertTemperaturesInText(String(itemObj.text).trim())))
                }
              }
            }
          }
        }
      }
    }
  }

  // Get image
  let imageUrl: string | undefined
  if (recipe.image) {
    if (typeof recipe.image === 'string') {
      imageUrl = recipe.image
    } else if (Array.isArray(recipe.image) && recipe.image.length > 0) {
      const firstImage = recipe.image[0]
      imageUrl = typeof firstImage === 'string' ? firstImage : (firstImage as Record<string, unknown>)?.url as string
    } else if (typeof recipe.image === 'object') {
      imageUrl = (recipe.image as Record<string, unknown>).url as string
    }
  }

  return {
    title,
    description,
    servings,
    ingredients,
    steps,
    imageUrl,
    sourceUrl: url.href,
    sourceName: url.hostname.replace('www.', ''),
  }
}

// Extract recipe from Apollo GraphQL state (common in React/Next.js sites)
function extractFromApolloState($: cheerio.CheerioAPI, url: URL): RecipeData | null {
  try {
    const scripts = $('script').toArray()

    for (const script of scripts) {
      const content = $(script).html() || ''

      // Look for Apollo state
      const apolloMatch = content.match(/window\.__APOLLO_STATE__\s*=\s*(\{[\s\S]*?\});?\s*(?:<\/script>|$|window\.)/)
      if (!apolloMatch) continue

      const apolloState = JSON.parse(apolloMatch[1])

      // Find the Recipe object
      const recipeKey = Object.keys(apolloState).find(key => key.startsWith('Recipe:'))
      if (!recipeKey) continue

      const recipe = apolloState[recipeKey]
      if (!recipe || !recipe.title) continue

      const title = decodeHtmlEntities(recipe.title)

      // Extract description from ingress (remove HTML)
      let description: string | undefined
      if (recipe.ingress) {
        description = decodeHtmlEntities(recipe.ingress.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim())
      }

      // Parse servings
      let servings: number | undefined
      if (recipe.servings) {
        const match = String(recipe.servings).match(/\d+/)
        if (match) servings = parseInt(match[0], 10)
      }

      // Extract ingredients from ingredient_lists
      const ingredients: Array<{ text: string; parsed: Ingredient }> = []
      if (recipe.ingredient_lists && Array.isArray(recipe.ingredient_lists)) {
        for (const listRef of recipe.ingredient_lists) {
          const listKey = listRef.id || (typeof listRef === 'string' ? listRef : null)
          const ingredientList = listKey ? apolloState[listKey] : null

          if (ingredientList && ingredientList.ingredients) {
            for (const ingRef of ingredientList.ingredients) {
              const ingKey = ingRef.id || (typeof ingRef === 'string' ? ingRef : null)
              const ing = ingKey ? apolloState[ingKey] : null

              if (ing && ing.ingredient) {
                const amount = ing.amount ? decodeHtmlEntities(String(ing.amount).trim()) : ''
                const name = decodeHtmlEntities(ing.ingredient)
                const text = amount ? `${amount} ${name}` : name
                const parsed = parseIngredientLine(text)
                ingredients.push({ text, parsed })
              }
            }
          }
        }
      }

      // Parse instructions (HTML to text)
      const steps: string[] = []
      if (recipe.instructions) {
        const instrHtml = recipe.instructions
        const $instr = cheerio.load(instrHtml)
        $instr('li').each((_, el) => {
          const text = decodeHtmlEntities($instr(el).text().trim())
          if (text) {
            steps.push(convertTemperaturesInText(text))
          }
        })

        // If no li elements, try splitting by newlines
        if (steps.length === 0) {
          const plainText = instrHtml.replace(/<[^>]*>/g, '\n').trim()
          const lines = plainText.split('\n').filter((s: string) => s.trim().length > 10)
          steps.push(...lines.map((s: string) => decodeHtmlEntities(convertTemperaturesInText(s.trim()))))
        }
      }

      // Get image
      let imageUrl: string | undefined
      if (recipe.featured_image?.json?.sources?.portrait) {
        imageUrl = recipe.featured_image.json.sources.portrait
      }

      if (title && (ingredients.length > 0 || steps.length > 0)) {
        return {
          title,
          description,
          servings,
          ingredients,
          steps,
          imageUrl,
          sourceUrl: url.href,
          sourceName: url.hostname.replace('www.', ''),
        }
      }
    }
  } catch (e) {
    console.error('Apollo state extraction error:', e)
  }

  return null
}

// Heuristic extraction for sites without Schema.org
function extractRecipeHeuristically($: cheerio.CheerioAPI, url: URL): RecipeData | null {
  // Try to find title
  let title = decodeHtmlEntities($('h1').first().text().trim())
  if (!title) {
    title = decodeHtmlEntities($('meta[property="og:title"]').attr('content') || '')
  }
  if (!title) {
    title = decodeHtmlEntities($('title').text().split('|')[0].split('-')[0].trim())
  }

  // Try to find description
  let description = $('meta[property="og:description"]').attr('content')
  if (!description) {
    description = $('meta[name="description"]').attr('content')
  }
  if (description) {
    description = decodeHtmlEntities(description)
  }

  // Try to find ingredients section
  const ingredients: Array<{ text: string; parsed: Ingredient }> = []

  // Common ingredient container selectors
  const ingredientSelectors = [
    '[class*="ingredient"] li',
    '[class*="Ingredient"] li',
    '.ingredients li',
    '.recipe-ingredients li',
    '[itemprop="recipeIngredient"]',
    'ul.ingredients li',
  ]

  for (const selector of ingredientSelectors) {
    const items = $(selector)
    if (items.length > 0) {
      items.each((_, el) => {
        const text = decodeHtmlEntities($(el).text().trim())
        if (text && text.length < 200) {
          const parsed = parseIngredientLine(text)
          ingredients.push({ text, parsed })
        }
      })
      break
    }
  }

  // Try to find steps/instructions
  const steps: string[] = []

  const stepSelectors = [
    '[class*="instruction"] li',
    '[class*="Instruction"] li',
    '[class*="direction"] li',
    '[class*="Direction"] li',
    '.recipe-instructions li',
    '.instructions li',
    '.directions li',
    '[itemprop="recipeInstructions"] li',
    '.method li',
  ]

  for (const selector of stepSelectors) {
    const items = $(selector)
    if (items.length > 0) {
      items.each((_, el) => {
        const text = decodeHtmlEntities($(el).text().trim())
        if (text && text.length > 10) {
          steps.push(convertTemperaturesInText(text))
        }
      })
      break
    }
  }

  // Get image
  let imageUrl = $('meta[property="og:image"]').attr('content')
  if (!imageUrl) {
    imageUrl = $('.recipe-image img, .post-image img, article img').first().attr('src')
  }

  if (!title || (ingredients.length === 0 && steps.length === 0)) {
    return null
  }

  return {
    title,
    description: description || undefined,
    ingredients,
    steps,
    imageUrl,
    sourceUrl: url.href,
    sourceName: url.hostname.replace('www.', ''),
  }
}
