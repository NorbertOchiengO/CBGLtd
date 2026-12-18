'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const links = [
  { label: 'Products', href: '/products' },
  { label: 'About us', href: '/#about' },
  { label: 'Contact', href: '/contact' },
]

function BrandName() {
  return (
    <Link
      href="/"
      aria-label="CBG Industries Ltd home"
      className="flex min-w-0 items-center gap-3"
    >
      <span aria-hidden="true" className="h-9 w-1 bg-primary" />
      <span className="flex flex-col leading-none">
        <span className="text-[1.05rem] font-semibold tracking-[0.13em] text-foreground">
          CBG
        </span>
        <span className="mt-1 text-[0.58rem] font-medium tracking-[0.2em] text-muted-foreground">
          INDUSTRIES LTD
        </span>
      </span>
    </Link>
  )
}

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  function closeMenu() {
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <BrandName />

        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-3 bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Request a quote
            <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </nav>

        <div className="relative md:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex size-11 items-center justify-center border border-border text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {isMenuOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
          </button>
          {isMenuOpen ? (
            <nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  closeMenu()
                  menuButtonRef.current?.focus()
                }
              }}
              className="absolute right-0 top-[calc(100%+0.75rem)] flex w-[min(18rem,calc(100vw-2.5rem))] flex-col border border-border bg-background p-2 shadow-xl"
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="px-4 py-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/contact"
                onClick={closeMenu}
                className="mt-1 flex items-center justify-between bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
              >
                Request a quote
                <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  )
}
