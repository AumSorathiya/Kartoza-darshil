"use client";

import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import { isRemoteImage } from "@/lib/products";
import type { ProductImage } from "@/types/commerce";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  badge?: string | null;
}

/** Product gallery: primary image with thumbnails (arrow-key navigable). */
export function ProductGallery({ images, productName, badge }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const safeIndex = Math.min(active, Math.max(0, images.length - 1));
  const current = images[safeIndex] ?? images[0];
  if (!current) return null;

  function onThumbKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + delta + images.length) % images.length;
    setActive(next);
    const list = event.currentTarget.parentElement;
    const target = list?.querySelectorAll<HTMLButtonElement>("button")[next];
    target?.focus();
  }

  return (
    <div className="gallery">
      {images.length > 1 ? (
        <div className="gallery__thumbs" role="group" aria-label={`${productName} image thumbnails`}>
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              className={`gallery__thumb ${index === safeIndex ? "is-active" : ""}`}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onThumbKeys(event, index)}
              aria-label={`Show image ${index + 1} of ${images.length}: ${image.alt}`}
              aria-pressed={index === safeIndex}
            >
              <Image src={image.src} alt="" fill sizes="88px" unoptimized={isRemoteImage(image.src)} />
            </button>
          ))}
        </div>
      ) : null}

      <figure className="gallery__main">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(min-width: 1000px) 50vw, 100vw"
          unoptimized={isRemoteImage(current.src)}
          className="gallery__img"
        />
        {badge ? <span className="badge gallery__badge">{badge}</span> : null}
        <figcaption className="sr-only">
          {productName} — image {safeIndex + 1} of {images.length}
        </figcaption>
      </figure>
    </div>
  );
}
