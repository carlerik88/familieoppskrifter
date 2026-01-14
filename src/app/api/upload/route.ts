import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads')

// Ensure upload directory exists
async function ensureUploadDir() {
  try {
    await mkdir(UPLOAD_DIR, { recursive: true })
  } catch (error) {
    // Directory might already exist
  }
}

// POST /api/upload - Upload an image
export async function POST(request: NextRequest) {
  try {
    await ensureUploadDir()

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'Ingen fil mottatt' },
        { status: 400 }
      )
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Ugyldig filtype. Bruk JPG, PNG, WebP eller GIF.' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Filen er for stor. Maks 5 MB.' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const ext = file.name.split('.').pop() || 'jpg'
    const filename = `${uuidv4()}.${ext}`
    const filepath = join(UPLOAD_DIR, filename)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Return the public URL
    const url = `/uploads/${filename}`

    return NextResponse.json({ url, filename })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Opplasting feilet' },
      { status: 500 }
    )
  }
}

// Download image from URL and save locally
export async function PUT(request: NextRequest) {
  try {
    await ensureUploadDir()

    const body = await request.json()
    const { imageUrl } = body

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Ingen bilde-URL oppgitt' },
        { status: 400 }
      )
    }

    // Validate URL
    try {
      const url = new URL(imageUrl)
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Invalid protocol')
      }
    } catch {
      return NextResponse.json(
        { error: 'Ugyldig bilde-URL' },
        { status: 400 }
      )
    }

    // Fetch the image
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FamilieoppskrifterBot/1.0)',
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Kunne ikke laste ned bildet' },
        { status: 400 }
      )
    }

    // Check content type
    const contentType = response.headers.get('content-type') || ''
    let ext = 'jpg'
    if (contentType.includes('png')) ext = 'png'
    else if (contentType.includes('webp')) ext = 'webp'
    else if (contentType.includes('gif')) ext = 'gif'

    // Generate filename and save
    const filename = `${uuidv4()}.${ext}`
    const filepath = join(UPLOAD_DIR, filename)

    const buffer = Buffer.from(await response.arrayBuffer())

    // Validate size
    if (buffer.length > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Bildet er for stort. Maks 5 MB.' },
        { status: 400 }
      )
    }

    await writeFile(filepath, buffer)

    const url = `/uploads/${filename}`
    return NextResponse.json({ url, filename })
  } catch (error) {
    console.error('Download image error:', error)
    return NextResponse.json(
      { error: 'Nedlasting av bilde feilet' },
      { status: 500 }
    )
  }
}
