import { productImagePath } from "@/config/images";
import type { SeedProduct } from "@/types/commerce";

/**
 * SEED PRODUCT DATA (demo catalogue)
 * ==================================
 * This file seeds the SQLite / Turso database the first time the site runs.
 * After that, the admin portal (`/admin`) is the place to add products, adjust
 * prices and stock status and edit listings — changes are stored in the
 * database and appear on the storefront immediately, with no rebuild required.
 *
 * These 20 demo pieces are sold directly by KARTOZA. The legacy affiliate
 * fields are kept on each record for database compatibility only and are
 * ignored by the storefront.
 *
 * Demo notice: prices, stock statuses and product copy are editable starting
 * points for a U.S. storefront, not verified supplier data.
 */

/** Direct-sale fulfilment copy stored with every product record (edit in one place). */
export const STANDARD_SHIPPING_INFO =
  "Sold and shipped directly by KARTOZA. Standard U.S. shipping is free on orders of $50 or more; otherwise a flat $5.95 applies. Pay in cash when your order is delivered.";

const img = (slug: string, index: number, alt: string) => ({
  src: productImagePath(slug, index),
  alt,
});

/** Legacy affiliate fields — leftover schema placeholders, not used by the storefront. */
const affiliateOff = {
  affiliateEnabled: false,
  affiliateUrl: null,
} as const;

export const seedProducts: SeedProduct[] = [
  /* ─────────────────────────────── KARTOZA PET ─────────────────────────────── */
  {
    id: "KZ-PET-001",
    name: "Waterproof Dog Car Seat Cover",
    slug: "waterproof-dog-car-seat-cover",
    department: "pet",
    category: "Car & Travel",
    price: 54,
    compareAtPrice: null,
    shortDescription:
      "A quilted, water-resistant seat cover that turns the back seat into a calm, protected space for your dog — and keeps the mess off your upholstery.",
    description:
      "Road trips and everyday errands are better with company. This quilted seat cover drapes over your rear bench to create a soft, protected zone for your dog while helping shield your upholstery from muddy paws, loose hair, drool and the occasional spilled bowl of water.\n\nThe hammock-style design bridges the gap between the back and front seats, while adjustable headrest straps and seat anchors help hold the cover in place. Side flaps protect the door panels, and when the adventure is over you can shake it out, fold it up and machine wash it ready for next time.",
    images: [
      img("waterproof-dog-car-seat-cover", 1, "A white dog resting on a quilted, water-resistant car seat cover fitted to a rear bench."),
      img("waterproof-dog-car-seat-cover", 2, "A small spaniel sitting on a cream leather back seat inside a bright car."),
      img("waterproof-dog-car-seat-cover", 3, "A white boxer resting comfortably on a padded car seat cover with contrast trim."),
      img("waterproof-dog-car-seat-cover", 4, "A small dog curled up on a soft blanket on a car seat during a journey."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
      {
        name: "Size",
        values: [{ label: "Standard" }, { label: "XL" }],
      },
    ],
    sku: "KZ-PET-001",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Quilted polyester top with water-resistant backing" },
      { label: "Fit", value: "Rear bench seats — Standard for sedans and crossovers, XL for larger SUVs and trucks" },
      { label: "Attachment", value: "Adjustable headrest straps, seat anchors and side flaps" },
      { label: "Cleaning", value: "Machine washable; air dry" },
      { label: "In the box", value: "Seat cover, fastening straps and anchor pins" },
    ],
    features: [
      "Quilted, padded surface gives your dog a comfortable place to settle",
      "Hammock design helps protect the seat base and the backs of the front seats",
      "Adjustable headrest straps and seat anchors help keep the cover in place",
      "Side flaps help shield door panels from scratches and drool",
      "Folds compactly for storage in the trunk or under a seat",
    ],
    careInstructions:
      "Machine wash cold on a gentle cycle. Air dry completely before refolding. Wipe small messes with a damp cloth and mild soap.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-008", "KZ-PET-003", "KZ-AUTO-004", "KZ-TRV-003"],
    seoTitle: "Waterproof Dog Car Seat Cover | KARTOZA",
    seoDescription:
      "A quilted, water-resistant dog car seat cover with adjustable straps and a hammock design. Available in Sand or Charcoal, Standard or XL. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: true,
    tags: ["dog", "car seat cover", "hammock", "back seat", "rear seat", "waterproof", "pet travel", "road trip", "suv", "truck", "puppy", "cover"],
    badge: "PET × AUTO",
  },
  {
    id: "KZ-PET-002",
    name: "Reusable Pet Hair Remover",
    slug: "reusable-pet-hair-remover",
    department: "pet",
    category: "Grooming & Cleaning",
    price: 19,
    compareAtPrice: null,
    shortDescription:
      "A reusable, refill-free roller that lifts embedded pet hair from couches, car seats, bedding and rugs in a few quick passes.",
    description:
      "If you share your home with a shedding pet, you already know where the hair ends up: the sofa, the car seat, your favorite jumper. This reusable remover uses a rolling brush head to lift hair from fabric and gather it in a built-in chamber instead of a sticky sheet.\n\nRoll back and forth in short strokes, then empty the chamber into the bin. No tape, batteries or refills to remember — just rinse-clean parts and a compact tool you can keep in the car or a drawer.",
    images: [
      img("reusable-pet-hair-remover", 1, "A person rolling a reusable pet hair remover over beige trousers while seated."),
      img("reusable-pet-hair-remover", 2, "Close-up of the reusable pet hair remover being pressed against a black sweater."),
      img("reusable-pet-hair-remover", 3, "A person using a roller on their trousers with a cat resting on a chair nearby."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-PET-002",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "ABS body with a reusable rolling brush head" },
      { label: "Use on", value: "Upholstery, car seats, bedding, carpets and clothing" },
      { label: "Refills", value: "None required" },
      { label: "Cleaning", value: "Wipe clean and air dry; empty the chamber after use" },
      { label: "In the box", value: "1 × reusable pet hair remover" },
    ],
    features: [
      "Rolling action works in both directions for quick touch-ups",
      "Built-in chamber collects hair for easy emptying",
      "No adhesive sheets, batteries or replacement parts",
      "Slim handle stores in a glovebox, console or cleaning caddy",
      "Works on upholstery, car seats, bedding and rugs",
    ],
    careInstructions:
      "Empty the collection chamber after each use. Wipe the body with a damp cloth and air dry before storing.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-006", "KZ-AUTO-007", "KZ-AUTO-003", "KZ-PET-001"],
    seoTitle: "Reusable Pet Hair Remover | KARTOZA",
    seoDescription:
      "Lift embedded pet hair from sofas, car seats and clothing with a reusable, refill-free roller. No tape, batteries or refills. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: true,
    tags: ["pet hair", "dog hair", "cat hair", "lint roller", "remover", "roller", "fur", "shedding", "car seat", "upholstery", "cleaning"],
    badge: null,
  },
  {
    id: "KZ-PET-003",
    name: "Portable Dog Water Bottle",
    slug: "portable-dog-water-bottle",
    department: "pet",
    category: "Travel & Outdoor",
    price: 24,
    compareAtPrice: null,
    shortDescription:
      "A squeeze bottle with a built-in flip-out trough, so your dog can drink fresh water on walks, hikes and long drives.",
    description:
      "Fresh water wherever the walk takes you. Unlock the cap, squeeze gently and water fills the flip-out trough for your dog to lap up; release and the leftover water flows back into the bottle.\n\nThe lock switch helps prevent accidental spills in your bag, while the carry strap clips onto a leash, belt loop or backpack. Choose 12 oz for everyday walks or 19 oz for longer outings and warmer days.",
    images: [
      img("portable-dog-water-bottle", 1, "A small dog wearing a harness sitting beside a portable dog water bottle on a dirt path."),
      img("portable-dog-water-bottle", 2, "An apricot poodle drinking water from a bottle on a sunny lawn."),
      img("portable-dog-water-bottle", 3, "A white dog drinking from a water bottle held by a hand outdoors."),
      img("portable-dog-water-bottle", 4, "A husky drinking water being poured from a bottle during an outdoor walk."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
      {
        name: "Size",
        values: [{ label: "12 oz" }, { label: "19 oz" }],
      },
    ],
    sku: "KZ-PET-003",
    stockStatus: "in_stock",
    specs: [
      { label: "Capacity", value: "12 oz (approx. 350 ml) or 19 oz (approx.550 ml)" },
      { label: "Material", value: "Food-grade plastic bottle with silicone seals" },
      { label: "Trough", value: "Flip-out silicone drinking trough" },
      { label: "Carry", value: "Attached strap clips to a leash, bag or belt loop" },
      { label: "In the box", value: "1 × portable dog water bottle" },
    ],
    features: [
      "One-handed squeeze operation fills the trough as your dog drinks",
      "Lock switch helps prevent spills between stops",
      "Unused water returns to the bottle when you release the pressure",
      "Carry strap attaches to a leash, belt loop or backpack",
      "Wide opening makes refilling and rinsing simple",
    ],
    careInstructions:
      "Hand wash in warm, soapy water after use and air dry fully before refilling. Do not place in the dishwasher, freezer or microwave.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-TRV-002", "KZ-PET-007", "KZ-PET-008", "KZ-PET-001"],
    seoTitle: "Portable Dog Water Bottle — 12 oz & 19 oz | KARTOZA",
    seoDescription:
      "A portable dog water bottle with a built-in flip-out trough and lock switch. Choose 12 oz or 19 oz in Sand or Charcoal. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: true,
    tags: ["dog water bottle", "portable", "travel", "walk", "hiking", "hydration", "water", "drinking", "outdoor", "leash"],
    badge: null,
  },
  {
    id: "KZ-PET-004",
    name: "Washable Snuffle Mat",
    slug: "washable-snuffle-mat",
    department: "pet",
    category: "Play & Enrichment",
    price: 29,
    compareAtPrice: null,
    shortDescription:
      "A soft, shaggy mat that turns treat time into a sniff-and-seek session for curious noses.",
    description:
      "Scatter dry treats or kibble through the fleece strips and let your dog root them out. The snuffle mat turns a handful of food into a satisfying, screen-free activity that engages your dog's natural foraging instinct.\n\nThe soft fleece strips are gentle on noses and paws, and the non-slip base helps keep the mat in one place while your dog works. After the game, toss it in a laundry bag and into the washing machine.",
    images: [
      img("washable-snuffle-mat", 1, "A small dog rooting with its nose in a soft fabric snuffle mat on a wooden floor."),
      img("washable-snuffle-mat", 2, "A white dog lying on a plush activity mat with colorful toys."),
      img("washable-snuffle-mat", 3, "A dog waiting attentively for a treat held by hand in a sunny garden."),
    ],
    variants: [
      {
        name: "Size",
        values: [{ label: "Medium" }, { label: "Large" }],
      },
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-PET-004",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Soft polyester fleece strips on a non-slip base" },
      { label: "Sizes", value: "Medium (approx. 15 × 15 in) and Large (approx. 23 × 23 in)" },
      { label: "Use", value: "Dry treats, kibble or small pieces of dog-safe fruit" },
      { label: "Cleaning", value: "Machine washable inside a laundry bag" },
      { label: "In the box", value: "1 × snuffle mat" },
    ],
    features: [
      "Fleece strips hide treats so dogs can sniff and root them out",
      "Turns everyday kibble into a longer, more satisfying activity",
      "Non-slip base helps keep the mat steady on tile and wood floors",
      "Gentle on noses and paws",
      "Rolls or folds for storage between uses",
    ],
    careInstructions:
      "Shake out crumbs after use. Machine wash cold on a gentle cycle inside a laundry bag; air dry before reuse. Always supervise your dog during play.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-005", "KZ-PET-002", "KZ-PET-006", "KZ-TRV-001"],
    seoTitle: "Washable Snuffle Mat for Dogs | KARTOZA",
    seoDescription:
      "A soft, machine-washable snuffle mat that turns treat time into a sniff-and-seek game. Available in Medium or Large. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: false,
    tags: ["snuffle mat", "snuffle", "enrichment", "puzzle", "treat", "foraging", "boredom", "play", "mat", "washable", "dog activity"],
    badge: null,
  },
  {
    id: "KZ-PET-005",
    name: "Silicone Lick Mat",
    slug: "silicone-lick-mat",
    department: "pet",
    category: "Play & Enrichment",
    price: 18,
    compareAtPrice: null,
    shortDescription:
      "A suction-backed silicone mat with textured wells that turns peanut butter, yogurt or wet food into a slow, satisfying treat.",
    description:
      "Spread a little peanut butter, plain yogurt or wet food across the textured wells and let your dog take their time licking it clean. The silicone surface holds spreads in place far longer than a bowl, turning a quick snack into a calmer, longer-lasting moment.\n\nPress the suction base onto a tile floor, bathtub wall or glass door to keep the mat steady. When your dog is finished, rinse it under warm water or place it on the top rack of the dishwasher.",
    images: [
      img("silicone-lick-mat", 1, "A dog licking its lips beside a bowl on a patterned tile floor after a treat."),
      img("silicone-lick-mat", 2, "Overhead view of an open peanut butter jar with a spoon on a dark surface."),
      img("silicone-lick-mat", 3, "A jar of creamy peanut butter with a wooden spoon on a warm wooden surface."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Earth", swatch: "#A77C59" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-PET-005",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Food-grade silicone" },
      { label: "Design", value: "Textured wells with a suction-cup base" },
      { label: "Use", value: "Peanut butter (xylitol-free), plain yogurt, wet food, puree" },
      { label: "Cleaning", value: "Dishwasher safe, top rack" },
      { label: "In the box", value: "1 × silicone lick mat" },
    ],
    features: [
      "Textured wells hold spreads so they last longer than a bowl",
      "Suction base sticks to smooth surfaces to keep the mat in place",
      "Flexible silicone is gentle on tongues and easy to rinse",
      "Top-rack dishwasher safe for quick clean-up",
      "Works as an everyday treat or a travel-friendly snack",
    ],
    careInstructions:
      "Wash with warm, soapy water or on the top rack of the dishwasher. Check for wear before each use and replace if damaged. Always supervise your dog, and never use spreads containing xylitol.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-004", "KZ-PET-002", "KZ-TRV-002", "KZ-PET-003"],
    seoTitle: "Silicone Lick Mat for Dogs | KARTOZA",
    seoDescription:
      "A suction-backed silicone lick mat with textured wells for peanut butter, yogurt or wet food. Dishwasher safe in Sand, Earth or Charcoal. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: false,
    tags: ["lick mat", "silicone", "treat", "peanut butter", "enrichment", "slow feeder", "calm", "mat", "dog"],
    badge: null,
  },
  {
    id: "KZ-PET-006",
    name: "Pet Grooming Brush",
    slug: "pet-grooming-brush",
    department: "pet",
    category: "Grooming & Cleaning",
    price: 22,
    compareAtPrice: null,
    shortDescription:
      "A gentle everyday brush with fine, rounded pins that smooth tangles and lift loose fur before it lands on your sofa.",
    description:
      "A few minutes of brushing after a walk or before bed keeps coats tidy and cuts down on the hair that ends up around the house. The fine pins glide through short and medium coats, lifting loose fur and gently working through small tangles.\n\nThe soft-grip handle gives you control without cramping your wrist, and the collected fur lifts away from the pad in one piece with a press of the retract button. A simple, satisfying part of your pet's routine.",
    images: [
      img("pet-grooming-brush", 1, "A hand brushing a small white dog with a grooming brush on a wooden floor."),
      img("pet-grooming-brush", 2, "A corgi being brushed with a grooming tool, looking up with its tongue out."),
      img("pet-grooming-brush", 3, "Close-up of a grooming brush moving through a white dog's fur."),
      img("pet-grooming-brush", 4, "A woman brushing a happy husky outdoors in warm sunlight."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Earth", swatch: "#A77C59" },
        ],
      },
    ],
    sku: "KZ-PET-006",
    stockStatus: "in_stock",
    specs: [
      { label: "Handle", value: "Soft-grip ABS with thumb rest" },
      { label: "Pins", value: "Fine stainless-steel pins with rounded tips" },
      { label: "Best for", value: "Short to medium coats; use gentle strokes on long or double coats" },
      { label: "Cleaning", value: "Retract pins, remove collected fur and wipe clean" },
      { label: "In the box", value: "1 × pet grooming brush" },
    ],
    features: [
      "Fine pins help smooth small tangles and lift loose fur",
      "Rounded pin tips are gentle on skin",
      "One-touch retract button releases collected fur from the pad",
      "Soft-grip handle keeps brushing comfortable",
      "Works on dogs and cats with short to medium coats",
    ],
    careInstructions:
      "Brush with gentle strokes in the direction of the coat. After use, retract the pins, remove collected fur and wipe the brush with a damp cloth.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-002", "KZ-PET-004", "KZ-TRV-001", "KZ-PET-001"],
    seoTitle: "Pet Grooming Brush for Dogs & Cats | KARTOZA",
    seoDescription:
      "A gentle everyday pet grooming brush with rounded stainless-steel pins and a one-touch self-cleaning pad. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: false,
    tags: ["grooming", "brush", "dog brush", "cat brush", "shedding", "deshedding", "coat", "fur", "pins", "groom"],
    badge: null,
  },
  {
    id: "KZ-PET-007",
    name: "Adjustable Dog Walking Leash",
    slug: "adjustable-dog-walking-leash",
    department: "pet",
    category: "Walks & Training",
    price: 26,
    compareAtPrice: null,
    shortDescription:
      "A lightweight webbing leash with a padded handle and an adjustable length for busy sidewalks or open trails.",
    description:
      "A good leash disappears in your hand. This one is made from woven nylon webbing that stays light on long walks, with a padded handle that is comfortable to hold and a metal swivel clasp that lets the lead move without twisting.\n\nThe length adjusts from 5 ft to 6 ft, giving you a shorter lead for crowded sidewalks and a little more room to explore on quiet trails. A small D-ring on the handle holds pick-up bags or a clip-on treat pouch.",
    images: [
      img("adjustable-dog-walking-leash", 1, "A hand holding a leash attached to a small terrier out on a walk."),
      img("adjustable-dog-walking-leash", 2, "Two dogs on leashes walking along a sandy path with the handler's hand in view."),
      img("adjustable-dog-walking-leash", 3, "A golden retriever puppy sitting on a low wall on a blue leash."),
      img("adjustable-dog-walking-leash", 4, "A small dog on a red leash walking beside its handler on a city sidewalk."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Earth", swatch: "#A77C59" },
        ],
      },
      {
        name: "Length",
        values: [{ label: "5 ft" }, { label: "6 ft" }],
      },
    ],
    sku: "KZ-PET-007",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Woven nylon webbing with metal hardware" },
      { label: "Lengths", value: "5 ft (1.5 m) or 6 ft (1.8 m)" },
      { label: "Clasp", value: "Metal swivel snap clip" },
      { label: "Handle", value: "Padded handle with accessory D-ring" },
      { label: "In the box", value: "1 × adjustable leash" },
    ],
    features: [
      "Adjustable length for crowded sidewalks or open trails",
      "Padded handle feels comfortable on longer walks",
      "Swivel clasp helps prevent twists and tangles",
      "D-ring on the handle holds pick-up bags or a small treat pouch",
      "Lightweight webbing coils neatly for storage",
    ],
    careInstructions:
      "Spot clean with mild soap and water. Air dry fully before storing. Check the clasp and stitching regularly and retire the leash if any part shows wear.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-PET-003", "KZ-TRV-001", "KZ-PET-008", "KZ-PET-001"],
    seoTitle: "Adjustable Dog Walking Leash — 5 ft & 6 ft | KARTOZA",
    seoDescription:
      "A lightweight adjustable dog leash in woven nylon with a padded handle and swivel clasp. Choose 5 ft or 6 ft in Sand, Charcoal or Earth. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: false,
    tags: ["leash", "lead", "walking", "dog walk", "nylon", "adjustable", "padded handle", "training", "outdoor"],
    badge: null,
  },
  {
    id: "KZ-PET-008",
    name: "Portable Pet Travel Organizer",
    slug: "portable-pet-travel-organizer",
    department: "pet",
    category: "Travel & Outdoor",
    price: 34,
    compareAtPrice: null,
    shortDescription:
      "A structured carry-all that keeps leashes, treats, bowls and pick-up bags in one grab-and-go place.",
    description:
      "Outings with your dog come with more gear than you think: the leash, a handful of treats, pick-up bags, a collapsible bowl, maybe a favorite toy. This organizer keeps all of it in one tidy bag by the door, so heading out takes seconds instead of a scavenger hunt.\n\nA zip pocket keeps treats separate from clean-up bags, a bottle sleeve holds water upright, and wipe-clean fabric handles muddy paws and sandy floors. Carry it by the top handle or across your shoulder with the adjustable strap.",
    images: [
      img("portable-pet-travel-organizer", 1, "Flat lay of a pet travel organizer bag with a leash, bowls, treats and accessories on a wooden surface."),
      img("portable-pet-travel-organizer", 2, "A small dog peeking out of a soft-sided brown pet carrier bag."),
      img("portable-pet-travel-organizer", 3, "A fluffy Pomeranian sitting in a brown carry bag on a light wooden floor."),
      img("portable-pet-travel-organizer", 4, "A dog resting in a bed surrounded by neatly arranged pet accessories on a wooden floor."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-PET-008",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Durable woven polyester with wipe-clean lining" },
      { label: "Pockets", value: "Zip treat pocket, front pocket, elastic bottle sleeve and mesh side pocket" },
      { label: "Carry", value: "Top handle and adjustable shoulder strap" },
      { label: "Cleaning", value: "Spot clean with a damp cloth" },
      { label: "In the box", value: "1 × travel organizer" },
    ],
    features: [
      "Separate pockets keep treats, toys, bowls and pick-up bags organized",
      "Bottle sleeve holds water upright next to the rest of your gear",
      "Wipe-clean lining handles muddy paws and sandy parking lots",
      "Carry handle and adjustable shoulder strap for hands-free trips",
      "Folds flat for storage between outings",
    ],
    careInstructions:
      "Wipe clean with a damp cloth and mild soap. Air dry fully before storing. Hand wash only.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-TRV-001", "KZ-PET-003", "KZ-PET-007", "KZ-PET-001"],
    seoTitle: "Portable Pet Travel Organizer Bag | KARTOZA",
    seoDescription:
      "A structured pet travel organizer with pockets for leashes, treats, bowls and bottles. Wipe-clean fabric in Sand or Charcoal. Shop KARTOZA Pet.",
    ...affiliateOff,
    featured: true,
    tags: ["travel bag", "organizer", "pet bag", "dog bag", "diaper bag", "walk bag", "carry bag", "travel", "outings", "leash"],
    badge: null,
  },

  /* ─────────────────────────────── KARTOZA AUTO ────────────────────────────── */
  {
    id: "KZ-AUTO-001",
    name: "Car Seat Gap Organizer",
    slug: "car-seat-gap-organizer",
    department: "auto",
    category: "Cabin Organization",
    price: 21,
    compareAtPrice: null,
    shortDescription:
      "A slim catch-all that slips into the gap between seat and console, so keys, coins and phones stop disappearing down there.",
    description:
      "The space between your seat and center console is where small things go to vanish. This slim organizer fills that gap with a soft-lined pocket for your phone, wallet, keys or charging cable — close at hand, out of the way of the seat belt, and no longer sliding under the seat.\n\nInstallation takes seconds: slide it into place, tuck the edge between the seat and console, and tuck the seat belt out of the way. Check the gap width in your vehicle before ordering — every cabin is a little different.",
    images: [
      img("car-seat-gap-organizer", 1, "Close-up of the gap between a car seat and center console where a seat gap organizer sits."),
      img("car-seat-gap-organizer", 2, "Warm brown leather car seat and console trim beside the seat gap."),
      img("car-seat-gap-organizer", 3, "Car center console with cupholders and gear selector seen from the driver's side."),
      img("car-seat-gap-organizer", 4, "Car cup holders and gear lever in a dark center console."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
      {
        name: "Set",
        values: [{ label: "Single" }, { label: "Pair" }],
      },
    ],
    sku: "KZ-AUTO-001",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Wipe-clean shell wrapped in soft-touch material with a padded lining" },
      { label: "Fit", value: "Designed for the seat-to-console gap; check your vehicle's gap width before ordering" },
      { label: "Installation", value: "Slides into place — no tools required" },
      { label: "Cleaning", value: "Wipe clean with a damp cloth" },
      { label: "In the box", value: "1 × seat gap organizer (choose Single or Pair)" },
    ],
    features: [
      "Fills the seat-to-console gap to help stop keys, coins and cards falling through",
      "Soft-lined pocket cushions and protects your phone",
      "Slim profile sits neatly beside the seat belt buckle",
      "Tool-free installation — slide in and go",
      "Wipe-clean surface makes crumbs and dust easy to remove",
    ],
    careInstructions:
      "Wipe with a damp cloth and mild detergent. Air dry before reinstalling. Remove the organizer before cleaning the interior with excess water.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-006", "KZ-AUTO-008", "KZ-AUTO-004", "KZ-AUTO-002"],
    seoTitle: "Car Seat Gap Organizer — Single or Pair | KARTOZA",
    seoDescription:
      "Fill the gap between car seat and console with a slim, soft-lined organizer for your phone, keys and coins. Charcoal or Sand. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: true,
    tags: ["seat gap", "gap filler", "organizer", "console", "phone holder", "car storage", "cabin", "between seats", "coin", "keys"],
    badge: "Everyday Essential",
  },
  {
    id: "KZ-AUTO-002",
    name: "Car Trunk Storage Organizer",
    slug: "car-trunk-storage-organizer",
    department: "auto",
    category: "Trunk & Cargo",
    price: 39,
    compareAtPrice: null,
    shortDescription:
      "A collapsible trunk organizer with structured walls and carry handles, so groceries, tools and pet gear stay upright and in one place.",
    description:
      "An open trunk has a way of turning into a pile. This organizer gives groceries, cleaning supplies, car care items and pet gear a fixed home, with structured walls that keep bottles upright and a removable divider for when you need one larger compartment.\n\nGrab it by the reinforced handles to carry everything inside in one trip. When you need the full trunk for luggage or a bulky find, the walls fold flat until you need them again.",
    images: [
      img("car-trunk-storage-organizer", 1, "A collapsible gray trunk organizer filled with car care items inside an open car trunk."),
      img("car-trunk-storage-organizer", 2, "An open car trunk fitted with organized storage compartments for tools and gear."),
      img("car-trunk-storage-organizer", 3, "A person arranging folded items inside a car trunk organizer."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
      {
        name: "Size",
        values: [{ label: "Medium" }, { label: "Large" }],
      },
    ],
    sku: "KZ-AUTO-002",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Heavyweight woven polyester with wipe-clean lining" },
      { label: "Structure", value: "Collapsible walls with a removable divider" },
      { label: "Securing", value: "Hook-and-loop strips on the base help keep it in place" },
      { label: "Carry", value: "Reinforced carry handles" },
      { label: "In the box", value: "1 × trunk organizer" },
    ],
    features: [
      "Keeps groceries, bottles, tools and pet supplies from rolling around the trunk",
      "Removable divider creates one larger compartment when needed",
      "Folds flat when not in use",
      "Reinforced handles make loading and unloading easy",
      "Wipe-clean lining handles everyday spills",
    ],
    careInstructions:
      "Empty and vacuum the organizer, then wipe the lining with a damp cloth. Air dry fully before folding. Do not machine wash.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-007", "KZ-AUTO-008", "KZ-TRV-004", "KZ-AUTO-001"],
    seoTitle: "Car Trunk Storage Organizer — Collapsible | KARTOZA",
    seoDescription:
      "A collapsible car trunk organizer with structured walls, a removable divider and carry handles. Medium or Large in Charcoal or Sand. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: true,
    tags: ["trunk organizer", "cargo", "storage", "boot", "groceries", "collapsible", "trunk", "car organizer", "tools"],
    badge: null,
  },
  {
    id: "KZ-AUTO-003",
    name: "Car Interior Cleaning Brush Kit",
    slug: "car-interior-cleaning-brush-kit",
    department: "auto",
    category: "Cleaning & Care",
    price: 24,
    compareAtPrice: null,
    shortDescription:
      "Soft-bristled detail brushes in several sizes for vents, seams, buttons and the corners a vacuum can't reach.",
    description:
      "Dust settles in the places a vacuum never quite reaches: air vents, radio buttons, the seam around the gear selector, the edge of the seat rail. This kit gives you the right brush for each of those spots, with soft bristles that lift dust without scratching trim.\n\nStart with the larger brush for vents and dash panels, then switch to the finer sizes for buttons and tight seams. Bristles rinse clean under running water, so the kit is ready for the next weekend reset.",
    images: [
      img("car-interior-cleaning-brush-kit", 1, "A person detailing the inside of a car door with a cleaning cloth and detail tools."),
      img("car-interior-cleaning-brush-kit", 2, "Close-up of a vacuum nozzle cleaning a fabric car seat."),
      img("car-interior-cleaning-brush-kit", 3, "A person wiping down a car dashboard and steering wheel during an interior clean."),
      img("car-interior-cleaning-brush-kit", 4, "A hand cleaning a car steering wheel with a cloth inside the cabin."),
    ],
    variants: [
      {
        name: "Kit",
        values: [{ label: "3-Piece" }, { label: "5-Piece" }],
      },
    ],
    sku: "KZ-AUTO-003",
    stockStatus: "in_stock",
    specs: [
      { label: "Includes", value: "3-piece or 5-piece set of detail brushes in mixed sizes" },
      { label: "Bristles", value: "Soft synthetic bristles" },
      { label: "Handles", value: "Grip-coated handles" },
      { label: "Best for", value: "Air vents, dashboard seams, console gaps and seat rails" },
      { label: "Cleaning", value: "Rinse bristles with water and air dry" },
    ],
    features: [
      "Multiple brush sizes for vents, seams, buttons and tight corners",
      "Soft bristles lift dust without scratching finished trim",
      "Comfortable grip handles keep your hand steady",
      "Reusable and easy to rinse clean after each use",
      "Small enough to keep in the glovebox or a cleaning caddy",
    ],
    careInstructions:
      "Rinse bristles under warm water after use and air dry bristles-down. Do not soak wooden or painted handles.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-007", "KZ-AUTO-002", "KZ-PET-002", "KZ-AUTO-001"],
    seoTitle: "Car Interior Cleaning Brush Kit | KARTOZA",
    seoDescription:
      "A soft-bristled car interior detail brush kit for vents, seams, buttons and console gaps. Choose 3-piece or 5-piece. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: false,
    tags: ["car cleaning", "brush kit", "detail brush", "interior", "vents", "dust", "detailing", "cleaning", "dash"],
    badge: null,
  },
  {
    id: "KZ-AUTO-004",
    name: "Car Seat Back Organizer",
    slug: "car-seat-back-organizer",
    department: "auto",
    category: "Cabin Organization",
    price: 29,
    compareAtPrice: null,
    shortDescription:
      "A back-of-seat organizer with pockets for tablets, bottles, tissues and the small essentials of a family road trip.",
    description:
      "Give the back seat somewhere to put things. This organizer straps to the front headrest and turns the back of the seat into a tidy row of pockets for a tablet, water bottles, tissues, snacks and charging cables — so the floor stays clearer and the driver is asked for things a little less often.\n\nAdjustable straps fit most front seats, and the wipe-clean fabric shrugs off crumbs and sticky fingers. It is a small change that makes a long drive noticeably calmer.",
    images: [
      img("car-seat-back-organizer", 1, "A multi-pocket car seat back organizer hanging from the front headrest, filled with accessories."),
      img("car-seat-back-organizer", 2, "A car seat back organizer with colorful accessories stored in its pockets."),
      img("car-seat-back-organizer", 3, "Close-up of the pockets on a car seat back organizer."),
      img("car-seat-back-organizer", 4, "Side view of a car seat back organizer fitted behind the driver's seat."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
      {
        name: "Set",
        values: [{ label: "Single" }, { label: "Set of 2" }],
      },
    ],
    sku: "KZ-AUTO-004",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Wipe-clean polyester with padded backing" },
      { label: "Attachment", value: "Adjustable straps fasten around the front headrest" },
      { label: "Pockets", value: "Tablet sleeve, bottle pockets, tissue pocket and small storage compartments" },
      { label: "Cleaning", value: "Wipe clean with a damp cloth" },
      { label: "In the box", value: "1 × seat back organizer (choose Single or Set of 2)" },
    ],
    features: [
      "Keeps back-seat essentials off the floor and within easy reach",
      "Dedicated tablet sleeve and bottle pockets for long drives",
      "Straps adjust to fit most front headrests",
      "Padded backing helps protect the seat behind it",
      "Wipe-clean fabric handles crumbs and spills",
    ],
    careInstructions:
      "Wipe clean with a damp cloth and mild soap. Air dry before refitting. Hand wash only.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-001", "KZ-AUTO-006", "KZ-AUTO-002", "KZ-TRV-003"],
    seoTitle: "Car Seat Back Organizer with Pockets | KARTOZA",
    seoDescription:
      "A car seat back organizer with a tablet sleeve, bottle pockets and tissue pocket. Adjustable straps, wipe-clean fabric. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: true,
    tags: ["seat back organizer", "back seat", "pockets", "tablet holder", "kids", "family road trip", "car storage", "kick mat", "organizer"],
    badge: null,
  },
  {
    id: "KZ-AUTO-005",
    name: "Car Sunshade",
    slug: "car-sunshade",
    department: "auto",
    category: "Sun & Window Protection",
    price: 27,
    compareAtPrice: null,
    shortDescription:
      "A foldable windshield sunshade that helps block direct sun and keep the cabin more comfortable while you're parked.",
    description:
      "Park in the sun and a closed car turns into an oven surprisingly fast. This reflective sunshade unfolds against the inside of the windshield to help block direct sunlight, ease steering-wheel heat and protect the dashboard from day-after-day glare.\n\nWhen you are ready to drive, twist it down into a compact circle and tuck it into the included pouch — it fits in the door pocket or glovebox without taking over the cabin.",
    images: [
      img("car-sunshade", 1, "A driver adjusting the sun visor inside a car, shading their eyes from bright daylight."),
      img("car-sunshade", 2, "Warm sunlight streaming through the windshield of a car onto the dashboard and steering wheel."),
      img("car-sunshade", 3, "Soft daylight filling a car interior through the windows."),
    ],
    variants: [
      {
        name: "Size",
        values: [{ label: "Standard" }, { label: "Large" }],
      },
    ],
    sku: "KZ-AUTO-005",
    stockStatus: "out_of_stock",
    specs: [
      { label: "Type", value: "Foldable windshield sunshade" },
      { label: "Material", value: "Reflective multilayer film with a flexible wire frame" },
      { label: "Sizes", value: "Standard for sedans and crossovers; Large for SUVs and trucks" },
      { label: "Storage", value: "Twist-folds into the included carry pouch" },
      { label: "In the box", value: "1 × sunshade with storage pouch" },
    ],
    features: [
      "Reflective surface helps block direct sunlight while parked",
      "Helps reduce glare and heat build-up on the dashboard and steering wheel",
      "Twist-fold design packs into a compact pouch",
      "Fits behind the sun visors to stay in place",
      "Two sizes for sedans, crossovers, SUVs and trucks",
    ],
    careInstructions:
      "Wipe the reflective surface with a soft, damp cloth. Air dry before folding. Store in the pouch away from sharp objects.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-008", "KZ-AUTO-007", "KZ-TRV-004", "KZ-AUTO-002"],
    seoTitle: "Foldable Car Sunshade for Windshield | KARTOZA",
    seoDescription:
      "A foldable reflective car sunshade with a storage pouch, designed to block direct sun while parked. Standard and Large sizes. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: false,
    tags: ["sunshade", "sun shade", "windshield", "sun", "heat", "uv", "summer", "shade", "visor", "window"],
    badge: null,
  },
  {
    id: "KZ-AUTO-006",
    name: "Car Console Storage Organizer",
    slug: "car-console-storage-organizer",
    department: "auto",
    category: "Cabin Organization",
    price: 23,
    compareAtPrice: null,
    shortDescription:
      "A divided tray for the center console that turns one deep, messy compartment into a tidy place for coins, cables and sunglasses.",
    description:
      "Center consoles are deep, dark and very good at swallowing small things. This drop-in tray sits on top and divides the space into shallow compartments, so your phone, sunglasses, coins, charging cable and lip balm each have a spot you can reach without digging.\n\nA removable insert lifts out when you need the full depth of the console, and the wipe-clean surface takes seconds to tidy. Check the interior dimensions of your console before ordering.",
    images: [
      img("car-console-storage-organizer", 1, "A smartphone resting neatly in a car center console tray."),
      img("car-console-storage-organizer", 2, "Top-down view of a light leather car center console with cup holders and storage."),
      img("car-console-storage-organizer", 3, "Car gear selector and center console in a light interior."),
      img("car-console-storage-organizer", 4, "Dark car center console with cup holders and controls."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
    ],
    sku: "KZ-AUTO-006",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Wipe-clean ABS with soft-touch lining" },
      { label: "Design", value: "Divided tray with a removable insert" },
      { label: "Installation", value: "Drop-in design — no tools required" },
      { label: "Fit", value: "Check your center console's interior dimensions before ordering" },
      { label: "In the box", value: "1 × console storage organizer" },
    ],
    features: [
      "Turns a deep console into organized, easy-to-reach compartments",
      "Keeps coins, cables, keys and sunglasses from sliding around",
      "Removable insert lets you use the full depth when needed",
      "Soft-touch lining helps prevent scratches and rattles",
      "Lifts out for quick cleaning",
    ],
    careInstructions:
      "Remove from the console and wipe with a damp cloth. Air dry fully before refitting.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-001", "KZ-AUTO-008", "KZ-AUTO-004", "KZ-AUTO-002"],
    seoTitle: "Car Console Storage Organizer Tray | KARTOZA",
    seoDescription:
      "A divided, drop-in console tray that organizes coins, cables, keys and sunglasses in your car. Wipe-clean, no tools needed. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: false,
    tags: ["console organizer", "center console", "tray", "car storage", "coins", "phone", "sunglasses", "cabin", "armrest"],
    badge: null,
  },
  {
    id: "KZ-AUTO-007",
    name: "Microfiber Car Cleaning Kit",
    slug: "microfiber-car-cleaning-kit",
    department: "auto",
    category: "Cleaning & Care",
    price: 22,
    compareAtPrice: null,
    shortDescription:
      "Plush microfiber cloths in three colors, cut for glass, paint and interior surfaces — a simple kit for weekly wipe-downs.",
    description:
      "A clean car is mostly a habit, and a good cloth makes the habit easier. This kit pairs soft, plush microfiber cloths in three colors so you can dedicate one to glass, one to paint and one to the interior without mixing them up.\n\nUse them dry for dust and fingerprints, or slightly damp for smudges on the dashboard and doors. When they get grimy, toss them in the wash and they are ready for the next weekend.",
    images: [
      img("microfiber-car-cleaning-kit", 1, "A hand wiping a car dashboard with a folded blue microfiber cloth."),
      img("microfiber-car-cleaning-kit", 2, "A hand using a blue microfiber cloth on a car steering wheel."),
      img("microfiber-car-cleaning-kit", 3, "A person wiping a car hood with a blue cloth and spray cleaner."),
      img("microfiber-car-cleaning-kit", 4, "Colorful microfiber towels and cleaning supplies arranged on a cart beside a car."),
    ],
    variants: [
      {
        name: "Set",
        values: [{ label: "6-Pack" }, { label: "12-Pack" }],
      },
    ],
    sku: "KZ-AUTO-007",
    stockStatus: "in_stock",
    specs: [
      { label: "Material", value: "Soft, lint-conscious microfiber blend" },
      { label: "Set", value: "6-pack or 12-pack in three colors for dedicated jobs" },
      { label: "Best for", value: "Glass, paint, dashboard, trim and interior surfaces" },
      { label: "Cleaning", value: "Machine wash warm; do not use fabric softener" },
      { label: "In the box", value: "Microfiber cloths in a reusable storage pouch" },
    ],
    features: [
      "Three colors make it easy to keep glass, paint and interior cloths separate",
      "Soft pile lifts dust and fingerprints without scratching",
      "Works dry for dusting or slightly damp for smudges",
      "Machine washable and reusable for years of weekend wipe-downs",
      "Compact pouch stores neatly in the trunk or a detailing caddy",
    ],
    careInstructions:
      "Machine wash warm with like colors. Do not use fabric softener or bleach. Tumble dry low or air dry.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-003", "KZ-AUTO-002", "KZ-PET-002", "KZ-AUTO-005"],
    seoTitle: "Microfiber Car Cleaning Kit — 6 or 12 Pack | KARTOZA",
    seoDescription:
      "Soft microfiber car cleaning cloths in three colors for glass, paint and interior surfaces. Choose a 6-pack or 12-pack. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: false,
    tags: ["microfiber", "cleaning cloth", "car cleaning", "towel", "glass", "dashboard", "wash", "detailing", "kit"],
    badge: null,
  },
  {
    id: "KZ-AUTO-008",
    name: "Compact Car Storage Accessories",
    slug: "compact-car-storage-accessories",
    department: "auto",
    category: "Cabin Organization",
    price: 32,
    compareAtPrice: null,
    shortDescription:
      "A four-piece set of the small organizers that make the biggest difference in a busy car: seat-gap pair, console tray, visor clip and seat-back hooks.",
    description:
      "If you are starting from zero, start here. This set gathers the organizers that make an immediate difference: a pair of seat-gap organizers for phones and keys, a divided console tray, a visor clip for cards and sunglasses, and two seat-back hooks for bags and groceries.\n\nEverything installs without tools and wipes clean in seconds. It is a simple reset for a daily driver, a first car or a rideshare-ready cabin.",
    images: [
      img("compact-car-storage-accessories", 1, "Light cream leather car interior with tidy seats and an organized cabin."),
      img("compact-car-storage-accessories", 2, "Tan leather car door trim and window switch detail."),
      img("compact-car-storage-accessories", 3, "Clean car interior with light seats, wood trim and an open door."),
      img("compact-car-storage-accessories", 4, "A driver adjusting the car sun visor where a visor clip would sit."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
    ],
    sku: "KZ-AUTO-008",
    stockStatus: "low_stock",
    specs: [
      { label: "Includes", value: "2 × seat gap organizers, 1 × console tray, 1 × visor clip, 2 × seat-back hooks" },
      { label: "Material", value: "Wipe-clean plastic with soft-touch lining and faux-leather wrap" },
      { label: "Installation", value: "No tools required" },
      { label: "Fit", value: "Seat-gap pieces fit most cabins — check your gap width; hooks fit standard headrest posts" },
      { label: "Care", value: "Wipe clean with a damp cloth" },
    ],
    features: [
      "A complete starter set for a tidier daily driver",
      "Seat-gap pair keeps phones, keys and coins from falling between seats",
      "Console tray and visor clip add order to the front cabin",
      "Two seat-back hooks hold bags and groceries off the floor",
      "Tool-free installation and wipe-clean materials",
    ],
    careInstructions:
      "Wipe each piece with a damp cloth and mild soap. Air dry before reinstalling. Do not use abrasive cleaners on the faux-leather wrap.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-001", "KZ-AUTO-006", "KZ-AUTO-004", "KZ-AUTO-002"],
    seoTitle: "Compact Car Storage Accessories — 4-Piece Set | KARTOZA",
    seoDescription:
      "A four-piece car storage set with seat gap organizers, console tray, visor clip and seat-back hooks. No tools needed. Shop KARTOZA Auto.",
    ...affiliateOff,
    featured: false,
    tags: ["car storage", "set", "bundle", "gift", "new driver", "seat gap", "console", "hooks", "visor", "starter kit"],
    badge: null,
  },

  /* ────────────────────────────── KARTOZA TRAVEL ───────────────────────────── */
  {
    id: "KZ-TRV-001",
    name: "Dog Car Travel Accessories",
    slug: "dog-car-travel-accessories",
    department: "travel",
    category: "Pet Travel",
    price: 46,
    compareAtPrice: null,
    shortDescription:
      "Everything your dog needs for a day out, packed as one easy kit: a portable water bottle, collapsible bowl, adjustable leash and pick-up bags in a carry pouch.",
    description:
      "A day out with your dog should not start with three trips back into the house. This kit gathers the essentials in one carry pouch: a 12 oz portable water bottle with a flip-out trough, a collapsible silicone bowl, an adjustable leash and a roll of pick-up bags.\n\nKeep the pouch in the trunk or by the door, and you are ready for rest stops, trailheads, patio lunches and weekends away. It is the KARTOZA Pet department, distilled for the road.",
    images: [
      img("dog-car-travel-accessories", 1, "A fluffy Pomeranian sitting in a brown carry bag on a light wooden floor."),
      img("dog-car-travel-accessories", 2, "A small dog looking out of a soft-sided travel carrier on a white background."),
      img("dog-car-travel-accessories", 3, "A dog resting in a bed surrounded by pet accessories, bowls and toys."),
      img("dog-car-travel-accessories", 4, "A golden retriever looking out of a car window at a mountain road."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-TRV-001",
    stockStatus: "in_stock",
    specs: [
      { label: "Includes", value: "12 oz portable water bottle, collapsible bowl, adjustable leash, pick-up bag roll and carry pouch" },
      { label: "Material", value: "Food-grade plastic, silicone, woven nylon and polyester" },
      { label: "Packed in", value: "Wipe-clean zip carry pouch" },
      { label: "Best for", value: "Day trips, road trips, walks and weekend getaways" },
      { label: "Care", value: "Hand wash bottle and bowl; spot clean pouch and leash" },
    ],
    features: [
      "One grab-and-go pouch covers water, walks and clean-up",
      "Bottle includes a flip-out trough that locks shut between stops",
      "Collapsible bowl flattens for compact storage",
      "Adjustable leash with padded handle and swivel clasp",
      "Leaves room in the trunk for the rest of the trip",
    ],
    careInstructions:
      "Hand wash the bottle and bowl in warm, soapy water and air dry fully. Spot clean the pouch and leash with a damp cloth.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-TRV-002", "KZ-PET-008", "KZ-PET-003", "KZ-PET-001"],
    seoTitle: "Dog Car Travel Accessories Kit | KARTOZA Travel",
    seoDescription:
      "A ready-packed dog travel kit with a 12 oz water bottle, collapsible bowl, adjustable leash and pick-up bags in a carry pouch. Shop KARTOZA Travel.",
    ...affiliateOff,
    featured: false,
    tags: ["dog travel", "travel kit", "pet travel", "road trip", "leash", "water bottle", "bowl", "gift", "set", "car"],
    badge: "Travel Edit",
  },
  {
    id: "KZ-TRV-002",
    name: "Portable Pet Water Accessories",
    slug: "portable-pet-water-accessories",
    department: "travel",
    category: "Pet Travel",
    price: 31,
    compareAtPrice: null,
    shortDescription:
      "Hydration on the go: a 19 oz portable water bottle, a collapsible silicone bowl and a spare seal, packed in a mesh travel pouch.",
    description:
      "Water is the one thing you cannot afford to forget on a long day out. This set pairs our larger 19 oz portable bottle with a collapsible bowl, so your dog can drink from the built-in trough on the move or lap from a bowl at the picnic stop.\n\nA spare silicone seal and a mesh travel pouch round out the kit. Clip it to a backpack or keep it in the trunk — it is a small kit that makes warm afternoons and long walks noticeably easier.",
    images: [
      img("portable-pet-water-accessories", 1, "A corgi drinking from a portable water bowl held by a hand on a beach."),
      img("portable-pet-water-accessories", 2, "A dog drinking water from a cup held by a hand in warm outdoor light."),
      img("portable-pet-water-accessories", 3, "A Dalmatian drinking water from a bottle outdoors."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Sand", swatch: "#D8C6AB" },
          { label: "Charcoal", swatch: "#3B423E" },
        ],
      },
    ],
    sku: "KZ-TRV-002",
    stockStatus: "in_stock",
    specs: [
      { label: "Includes", value: "19 oz portable water bottle, collapsible silicone bowl, spare seal and mesh pouch" },
      { label: "Material", value: "Food-grade plastic bottle, food-grade silicone bowl and seals" },
      { label: "Bottle capacity", value: "19 oz (approx. 550 ml)" },
      { label: "Best for", value: "Long walks, hikes, beach days and road trips" },
      { label: "Care", value: "Hand wash bottle; dishwasher-safe bowl (top rack)" },
    ],
    features: [
      "Larger 19 oz bottle covers longer outings and warmer days",
      "Flip-out trough lets your dog drink without a separate bowl",
      "Collapsible bowl is handy at rest stops and picnic breaks",
      "Spare silicone seal helps you keep going if a seal is lost",
      "Mesh pouch keeps the set together in a backpack or trunk",
    ],
    careInstructions:
      "Hand wash the bottle and seals in warm, soapy water and air dry fully. Wash the silicone bowl on the top rack of the dishwasher or by hand.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-TRV-001", "KZ-PET-003", "KZ-PET-005", "KZ-TRV-004"],
    seoTitle: "Portable Pet Water Accessories Set | KARTOZA Travel",
    seoDescription:
      "A portable pet water set with a 19 oz bottle, collapsible silicone bowl, spare seal and mesh pouch. Built for walks, hikes and road trips. Shop KARTOZA Travel.",
    ...affiliateOff,
    featured: false,
    tags: ["pet water", "portable water", "travel", "bowl", "bottle", "hydration", "dog", "hiking", "beach", "set", "gift"],
    badge: "Travel Edit",
  },
  {
    id: "KZ-TRV-003",
    name: "Car Travel Organizers",
    slug: "car-travel-organizers",
    department: "travel",
    category: "Road Trip Organization",
    price: 48,
    compareAtPrice: null,
    shortDescription:
      "A matched set for a calmer cabin on long drives: a seat-back organizer, a seat-gap organizer, a console tray and a visor clip.",
    description:
      "This is the KARTOZA Auto department, packed for the open road. Everything you need for a tidy cabin on a long drive — a seat-back organizer for the passengers behind you, a seat-gap organizer up front, a console tray for small essentials and a visor clip for cards and sunglasses — in one matching set.\n\nInstall it all before you pull out of the driveway and enjoy a cabin where the phone, the tissues, the snacks and the toll cards each have a place. No tools needed.",
    images: [
      img("car-travel-organizers", 1, "A car seat back organizer with accessories stored in its pockets, viewed from the front seat."),
      img("car-travel-organizers", 2, "Close-up of the pockets on a black car seat back organizer."),
      img("car-travel-organizers", 3, "A car seat back organizer hanging behind the front seat, filled with travel items."),
      img("car-travel-organizers", 4, "A multi-pocket car seat back organizer viewed from the passenger side."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
    ],
    sku: "KZ-TRV-003",
    stockStatus: "in_stock",
    specs: [
      { label: "Includes", value: "1 × seat back organizer, 1 × seat gap organizer, 1 × console tray, 1 × visor clip" },
      { label: "Material", value: "Wipe-clean polyester, ABS and soft-touch lining" },
      { label: "Installation", value: "No tools required" },
      { label: "Fit", value: "Seat-gap piece fits most cabins — check your gap width; seat-back straps fit most headrests" },
      { label: "Care", value: "Wipe clean with a damp cloth" },
    ],
    features: [
      "Four matching organizers for the front and back of the cabin",
      "Seat-back pockets keep back-seat essentials within reach",
      "Seat-gap and console pieces corral phones, keys and coins",
      "Visor clip holds parking cards, tickets and sunglasses",
      "One coordinated charcoal or sand finish across the set",
    ],
    careInstructions:
      "Wipe each piece with a damp cloth and mild soap. Air dry before reinstalling.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-004", "KZ-AUTO-001", "KZ-AUTO-006", "KZ-TRV-004"],
    seoTitle: "Car Travel Organizers — 4-Piece Cabin Set | KARTOZA Travel",
    seoDescription:
      "A matched car travel organizer set: seat back organizer, seat gap organizer, console tray and visor clip. No tools needed. Shop KARTOZA Travel.",
    ...affiliateOff,
    featured: false,
    tags: ["car organizers", "road trip", "travel set", "cabin", "seat back", "seat gap", "console", "gift", "set", "car travel"],
    badge: "Travel Edit",
  },
  {
    id: "KZ-TRV-004",
    name: "Everyday Road Trip Essentials",
    slug: "everyday-road-trip-essentials",
    department: "travel",
    category: "Road Trip Organization",
    price: 58,
    compareAtPrice: null,
    shortDescription:
      "The grab-and-go kit for weekend drives: a collapsible trunk organizer, a 6-pack of microfiber cloths, an interior detail brush and a storage pouch.",
    description:
      "Some people pack for a road trip weeks in advance. The rest of us throw everything in the trunk an hour before leaving. This kit is for the second group: a collapsible trunk organizer to keep groceries and gear in one place, a 6-pack of microfiber cloths for quick clean-ups at rest stops, an interior detail brush for dusty vents and a storage pouch for it all.\n\nLeave it in the trunk and you are a little more ready for every weekend drive, beach day and spontaneous detour.",
    images: [
      img("everyday-road-trip-essentials", 1, "A woman sitting in an open car trunk with a wooden crate, ready for a road trip."),
      img("everyday-road-trip-essentials", 2, "Golden-hour view of a hand on the steering wheel of a car driving through open countryside."),
      img("everyday-road-trip-essentials", 3, "View from the back seat looking toward the windshield on a scenic coastal drive."),
      img("everyday-road-trip-essentials", 4, "A traveler relaxing in the open trunk of a car packed with road trip essentials."),
    ],
    variants: [
      {
        name: "Color",
        values: [
          { label: "Charcoal", swatch: "#3B423E" },
          { label: "Sand", swatch: "#D8C6AB" },
        ],
      },
    ],
    sku: "KZ-TRV-004",
    stockStatus: "in_stock",
    specs: [
      { label: "Includes", value: "Collapsible trunk organizer, 6-pack microfiber cloths, interior detail brush and storage pouch" },
      { label: "Material", value: "Woven polyester, microfiber, soft synthetic bristles and plastic" },
      { label: "Best for", value: "Weekend drives, beach days, camping trips and everyday errands" },
      { label: "Care", value: "Wipe organizer and handle; machine wash cloths; rinse brush" },
      { label: "Packed size", value: "Folds flat for storage between trips" },
    ],
    features: [
      "Trunk organizer keeps groceries, gear and bottles in one place",
      "Microfiber cloths handle dusty dashboards and smudged glass at rest stops",
      "Detail brush reaches vents and seams on the go",
      "Folds flat when not in use",
      "A practical starter kit for new drivers and weekend travelers",
    ],
    careInstructions:
      "Empty and wipe the trunk organizer, air dry before folding. Machine wash microfiber cloths warm without fabric softener. Rinse the brush and air dry.",
    shippingInfo: STANDARD_SHIPPING_INFO,
    relatedProductIds: ["KZ-AUTO-002", "KZ-AUTO-007", "KZ-AUTO-003", "KZ-TRV-002"],
    seoTitle: "Everyday Road Trip Essentials Kit | KARTOZA Travel",
    seoDescription:
      "A road trip essentials kit with a collapsible trunk organizer, 6 microfiber cloths, interior detail brush and storage pouch. Shop KARTOZA Travel.",
    ...affiliateOff,
    featured: true,
    tags: ["road trip", "essentials", "travel kit", "trunk organizer", "microfiber", "brush", "gift", "weekend", "car travel", "set"],
    badge: "Travel Edit",
  },
];

/** Count of demo pieces seeded on first run, used by the database bootstrap. */
export const SEED_PRODUCT_COUNT = seedProducts.length;
