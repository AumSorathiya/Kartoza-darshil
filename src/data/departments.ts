import type { DepartmentId } from "@/types/commerce";
import { images } from "@/config/images";

export interface Department {
  id: DepartmentId;
  /** URL segment: /pet, /auto, /travel */
  slug: DepartmentId;
  href: string;
  /** Brand lockup shown in the UI: KARTOZA + department word. */
  wordmark: string;
  word: string;
  /** Full display name, e.g. "KARTOZA Pet". */
  name: string;
  number: string;
  /** Short description used on cards. */
  tagline: string;
  /** Lead paragraph on the department page. */
  intro: string;
  /** Second paragraph on the department page. */
  story: string;
  image: { src: string; alt: string; width: number; height: number };
  seoTitle: string;
  seoDescription: string;
}

export const departments: Department[] = [
  {
    id: "pet",
    slug: "pet",
    href: "/pet",
    wordmark: "KARTOZA",
    word: "PET",
    name: "KARTOZA Pet",
    number: "01",
    tagline:
      "Considered essentials for the four-legged companions who make every day better.",
    intro:
      "Life with a dog is made of small, ordinary moments — the morning walk, the ride to the park, the quiet hour on the sofa afterward. KARTOZA Pet gathers the practical pieces that make those moments easier, tidier and a little more enjoyable.",
    story:
      "From a quilted seat cover that keeps the back seat usable to a water bottle built for rest stops, every piece is chosen for a clear purpose: it should solve something real, feel good to use and fit quietly into your routine.",
    image: images.departmentPet,
    seoTitle: "KARTOZA Pet — Considered Essentials for Dogs",
    seoDescription:
      "Shop KARTOZA Pet for thoughtfully selected dog essentials: car seat covers, portable water bottles, grooming tools, enrichment mats, leashes and travel organizers — shipped across the United States.",
  },
  {
    id: "auto",
    slug: "auto",
    href: "/auto",
    wordmark: "KARTOZA",
    word: "AUTO",
    name: "KARTOZA Auto",
    number: "02",
    tagline:
      "Practical details and thoughtful accessories for a more organized drive.",
    intro:
      "A calmer drive starts with a tidier cabin. KARTOZA Auto focuses on the small, useful details that make a car easier to live with — the places where keys, cables and groceries end up, and the surfaces that collect dust between washes.",
    story:
      "Each organizer, tray and cleaning tool is selected to earn its place: simple to install, easy to wipe clean and designed to look at home in a well-kept interior without shouting for attention.",
    image: images.departmentAuto,
    seoTitle: "KARTOZA Auto — Car Organization & Cleaning Essentials",
    seoDescription:
      "Shop KARTOZA Auto for practical car accessories: seat gap organizers, trunk storage, seat back organizers, console trays, sunshades and cleaning kits — shipped across the United States.",
  },
  {
    id: "travel",
    slug: "travel",
    href: "/travel",
    wordmark: "KARTOZA",
    word: "TRAVEL",
    name: "KARTOZA Travel",
    number: "03",
    tagline:
      "Where KARTOZA Pet and KARTOZA Auto meet — kits for the road ahead.",
    intro:
      "Some of the best days begin with a full tank and a packed trunk. KARTOZA Travel is the shared collection that brings our Pet and Auto departments together: ready-made sets for pets on the move and for the people who drive them.",
    story:
      "Rather than adding another category of clutter, each Travel set pairs a few genuinely useful pieces — water, organization, a tidy place to settle — so you can pack once and get going.",
    image: images.travel,
    seoTitle: "KARTOZA Travel — Road Trip & Pet Travel Essentials",
    seoDescription:
      "Shop KARTOZA Travel: curated sets of dog travel accessories, portable pet water gear, car travel organizers and everyday road trip essentials — shipped across the United States.",
  },
];

export const departmentMap: Record<DepartmentId, Department> = Object.fromEntries(
  departments.map((d) => [d.id, d]),
) as Record<DepartmentId, Department>;

export function getDepartment(id: DepartmentId): Department {
  return departmentMap[id];
}

export function isDepartmentId(value: string): value is DepartmentId {
  return value === "pet" || value === "auto" || value === "travel";
}
