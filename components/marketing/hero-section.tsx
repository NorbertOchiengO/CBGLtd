import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#171817] text-white">
      <div className="absolute inset-0 -z-20">
        <Image
          src="/images/materials-warehouse.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-65"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/15" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

      <div className="mx-auto flex min-h-[650px] max-w-[1440px] flex-col justify-between px-5 pb-8 pt-20 sm:min-h-[700px] sm:px-8 sm:pt-28 lg:min-h-[740px] lg:px-12 lg:pt-32">
        <div className="max-w-3xl animate-rise-in">
          <p className="mb-7 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/75 sm:text-sm">
            <span className="h-px w-9 bg-primary" />
            CBG Industries Ltd · Corporate catalogue
          </p>
          <h1 className="max-w-3xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[5.5rem]">
            Quality industrial materials.
            <span className="mt-2 block text-white/65">Reliable supply.</span>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
            Discover industrial and commercial materials through CBG Industries. Explore the catalogue and connect with our team about your supply requirements.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex min-h-14 items-center justify-center gap-3 bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Explore products
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
            <Link
              href="#contact"
              className="inline-flex min-h-14 items-center justify-center border border-white/45 px-6 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Request a quote
            </Link>
          </div>
        </div>

        <div className="flex items-end justify-between gap-6 border-t border-white/25 pt-5 text-xs font-medium uppercase tracking-[0.16em] text-white/65 sm:text-sm">
          <span>Materials for business and industry</span>
          <Link href="/products" className="inline-flex items-center gap-2 hover:text-white">
            Scroll to explore
            <ArrowDown aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </section>
  )
}
