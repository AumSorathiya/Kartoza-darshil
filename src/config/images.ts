/**
 * Central image configuration.
 *
 * - Editorial imagery (hero, department cards, Travel, About) is configured here.
 * - Product imagery lives in `src/data/products.ts` (src + alt per gallery image)
 *   and on disk under `public/images/products/<product-slug>/01.jpg, 02.jpg …`.
 *
 * To replace any photograph, overwrite the file with the same name and aspect
 * ratio, or point the `src` at a new file. No component changes are required.
 */
export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const images = {
  hero: {
    src: "/images/editorial/hero.jpg",
    alt: "A white dog resting its head on a quilted car seat cover in the back seat of a car.",
    width: 1200,
    height: 1500,
  },
  departmentPet: {
    src: "/images/editorial/department-pet.jpg",
    alt: "Warm close-up portrait of a golden retriever against a soft sand-colored backdrop.",
    width: 1200,
    height: 1500,
  },
  departmentAuto: {
    src: "/images/editorial/department-auto.jpg",
    alt: "Light cream leather car interior with a neatly arranged center console.",
    width: 1200,
    height: 1500,
  },
  travel: {
    src: "/images/editorial/travel.jpg",
    alt: "Evening light through a car windshield on an open road, seen from the driver's seat.",
    width: 1600,
    height: 1200,
  },
  aboutDogWindow: {
    src: "/images/editorial/about-dog-window.jpg",
    alt: "A small white dog looks out of a car window at a mountain road ahead.",
    width: 1200,
    height: 1500,
  },
  packaging: {
    src: "/images/brand/kartoza-packaging.jpg",
    alt: "KARTOZA Pet and KARTOZA Auto packaging boxes resting on travertine stone and linen.",
    width: 2200,
    height: 1238,
  },
  ogImage: {
    src: "/og-image.jpg",
    alt: "KARTOZA — More to Explore, More to Adore.",
    width: 1200,
    height: 630,
  },
} satisfies Record<string, ImageAsset>;

/** Build the public path for a product gallery image (01.jpg, 02.jpg …). */
export function productImagePath(slug: string, index = 1): string {
  return `/images/products/${slug}/${String(index).padStart(2, "0")}.jpg`;
}

/** Shared aspect ratio for all product photography (width / height). */
export const PRODUCT_IMAGE_RATIO = 1;
