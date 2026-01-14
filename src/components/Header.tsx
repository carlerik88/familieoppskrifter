'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { nb } from '@/lib/strings.nb'
import { cn } from '@/lib/utils'
import { Home, List, Plus, ArrowLeft, UtensilsCrossed } from 'lucide-react'
import Button from './ui/Button'

interface HeaderProps {
  showBack?: boolean
  backHref?: string
  title?: string
}

export default function Header({ showBack, backHref = '/', title }: HeaderProps) {
  const pathname = usePathname()

  const isHome = pathname === '/'
  const isList = pathname === '/liste'
  const isAdd = pathname.startsWith('/oppskrift/ny') || pathname.startsWith('/oppskrift/importer')

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-secondary-100">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left side */}
          <div className="flex items-center gap-4">
            {showBack ? (
              <Link href={backHref}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-5 h-5 mr-1" />
                  {nb.back}
                </Button>
              </Link>
            ) : (
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                  <UtensilsCrossed className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-xl text-secondary-900 hidden sm:block">
                  {nb.appName}
                </span>
              </Link>
            )}

            {title && showBack && (
              <h1 className="font-semibold text-secondary-900 truncate max-w-[200px] sm:max-w-md">
                {title}
              </h1>
            )}
          </div>

          {/* Right side - Navigation */}
          {!showBack && (
            <nav className="flex items-center gap-2">
              <Link href="/">
                <Button
                  variant={isHome ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(isHome && 'bg-primary-100 text-primary-700')}
                >
                  <Home className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">{nb.home}</span>
                </Button>
              </Link>
              <Link href="/liste">
                <Button
                  variant={isList ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(isList && 'bg-primary-100 text-primary-700')}
                >
                  <List className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">{nb.allRecipes}</span>
                </Button>
              </Link>
              <Link href="/oppskrift/ny">
                <Button
                  variant={isAdd ? 'primary' : 'outline'}
                  size="sm"
                >
                  <Plus className="w-5 h-5 sm:mr-2" />
                  <span className="hidden sm:inline">{nb.addRecipe}</span>
                </Button>
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  )
}
