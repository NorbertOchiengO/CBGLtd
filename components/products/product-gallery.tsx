'use client'

import Image from 'next/image'
import { useState } from 'react'

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const usableImages = images.length ? images : ['/placeholder.svg']
  const [activeImage, setActiveImage] = useState(usableImages[0])

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={activeImage}
          alt={`${name} — illustrative product image`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <span className="absolute left-4 top-4 bg-white/90 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-foreground">
          Illustrative image
        </span>
      </div>
      {usableImages.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-3" aria-label={`${name} product images`}>
          {usableImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={activeImage === image}
              onClick={() => setActiveImage(image)}
              className={`relative aspect-square overflow-hidden border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${activeImage === image ? 'border-primary' : 'border-transparent'}`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
