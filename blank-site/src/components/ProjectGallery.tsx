'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export interface GalleryItem {
  id: string
  alt?: string
  thumbSrc: string
  fullSrc: string
}

interface ProjectGalleryProps {
  items: GalleryItem[]
}

export default function ProjectGallery({ items }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const isOpen = activeIndex !== null && items.length > 0

  const showPrev = useCallback(() => {
    setActiveIndex((i) => (i === null ? i : (i - 1 + items.length) % items.length))
  }, [items.length])

  const showNext = useCallback(() => {
    setActiveIndex((i) => (i === null ? i : (i + 1) % items.length))
  }, [items.length])

  // keyboard navigation, close on Escape, body scroll lock while open
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null)
      else if (e.key === 'ArrowLeft') showPrev()
      else if (e.key === 'ArrowRight') showNext()
    }

    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, showPrev, showNext])

  const activeItem = isOpen ? items[activeIndex!] : null

  // preload neighbouring full-size images for smooth navigation
  useEffect(() => {
    if (!isOpen || items.length < 2) return
    const i = activeIndex!
    ;[(i - 1 + items.length) % items.length, (i + 1) % items.length].forEach((n) => {
      const img = new window.Image()
      img.src = items[n].fullSrc
    })
  }, [isOpen, activeIndex, items])

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="group relative aspect-square w-full overflow-hidden rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-steelform-primary"
            aria-label={`View image ${index + 1} of ${items.length}: ${item.alt || 'project photo'}`}
          >
            <Image
              src={item.thumbSrc}
              alt={item.alt || ''}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {isOpen && activeItem && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Image ${activeIndex! + 1} of ${items.length}: ${activeItem.alt || 'project photo'}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setActiveIndex(null)}
        >
          {/* Close */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setActiveIndex(null)
            }}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X size={24} />
          </button>

          {/* Previous */}
          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showPrev()
              }}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:left-4"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* Image */}
          <div className="flex max-h-full max-w-full flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <Image
              src={activeItem.fullSrc}
              alt={activeItem.alt || ''}
              width={1920}
              height={1080}
              unoptimized
              className="max-h-[85vh] max-w-full rounded-lg object-contain"
            />
            <div className="flex items-center gap-4 text-sm text-white/80">
              {activeItem.alt && <span>{activeItem.alt}</span>}
              <span aria-label={`Image ${activeIndex! + 1} of ${items.length}`}>
                {activeIndex! + 1} / {items.length}
              </span>
            </div>
          </div>

          {/* Next */}
          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showNext()
              }}
              aria-label="Next image"
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:right-4"
            >
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      )}
    </>
  )
}