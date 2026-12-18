export const DISTRICTS = [
  "Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapainawabganj","Chattogram","Chuadanga","Cox's Bazar","Cumilla","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokati","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon",
] as const

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled"

export type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice"

export interface HarvestBatch {
  id: string
  slug: string
  cropName: string
  category: CropCategory
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  harvestDateLabel: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  minOrderKg: number
  deliveryCharge: number
  status: BatchStatus
  operatorName: string
  farmName: string
  highlights: string[]
}

export const CROP_CATEGORIES: { name: CropCategory; icon: string; note: string }[] = [
  { name: "Fruit", icon: "🥭", note: "Mango, lychee, jackfruit" },
  { name: "Vegetable", icon: "🥬", note: "Fresh seasonal greens" },
  { name: "Rice & Grain", icon: "🌾", note: "Aromatic & staple grains" },
  { name: "Fish", icon: "🐟", note: "River & pond catch" },
  { name: "Honey & Dairy", icon: "🍯", note: "Pure, traceable sources" },
  { name: "Spice", icon: "🌶️", note: "Bold local spices" },
]

export const BATCHES: HarvestBatch[] = [
  {
    id: "b1",
    slug: "rajshahi-himsagar-mango-2026",
    cropName: "Himsagar Mango",
    category: "Fruit",
    title: "Rajshahi Himsagar, early harvest",
    description:
      "Classic Rajshahi Himsagar grown in Barind tract orchards with natural ripening. Sweet aroma, fiberless flesh, and hand-sorted grading. Pre-order now and receive within 48 hours of harvest.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?q=80&w=1400&auto=format&fit=crop",
    district: "Rajshahi",
    harvestDate: "2026-06-10",
    harvestDateLabel: "10 Jun 2026",
    totalKg: 2000,
    availableKg: 1640,
    pricePerKg: 120,
    minOrderKg: 5,
    deliveryCharge: 120,
    status: "open",
    operatorName: "Abdul Karim",
    farmName: "Barind Mango Growers",
    highlights: ["Naturally ripened", "Hand sorted", "Traceable farm source"],
  },
  {
    id: "b2",
    slug: "dinajpur-kataribhog-rice-2026",
    cropName: "Kataribhog Rice",
    category: "Rice & Grain",
    title: "Dinajpur Kataribhog, aromatic new crop",
    description:
      "Premium Kataribhog aromatic rice from Dinajpur's traditional growers. Cleaned, sun-dried, and packed at source. Perfect for polao, biryani, and festive meals.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1400&auto=format&fit=crop",
    district: "Dinajpur",
    harvestDate: "2026-06-25",
    harvestDateLabel: "25 Jun 2026",
    totalKg: 3000,
    availableKg: 2200,
    pricePerKg: 95,
    minOrderKg: 10,
    deliveryCharge: 100,
    status: "open",
    operatorName: "Rafiqul Islam",
    farmName: "Dinajpur Grain Collective",
    highlights: ["Aromatic premium grain", "Sun dried", "Source packed"],
  },
  {
    id: "b3",
    slug: "sylhet-litchi-2026",
    cropName: "Bombai Lychee",
    category: "Fruit",
    title: "Sylhet Bombai Lychee, garden fresh",
    description:
      "Juicy Bombai lychees picked at peak sweetness from Sylhet hill-side gardens. Pre-book your kilos to get them within a day of picking.",
    image:
      "https://images.unsplash.com/photo-1626074353765-517a681e40be?q=80&w=1400&auto=format&fit=crop",
    district: "Sylhet",
    harvestDate: "2026-05-28",
    harvestDateLabel: "28 May 2026",
    totalKg: 800,
    availableKg: 320,
    pricePerKg: 260,
    minOrderKg: 2,
    deliveryCharge: 150,
    status: "open",
    operatorName: "Mina Begum",
    farmName: "Sylhet Garden Co-op",
    highlights: ["Peak sweetness", "Picked to order", "Fast dispatch"],
  },
  {
    id: "b4",
    slug: "sundarbans-natural-honey-2026",
    cropName: "Sundarbans Honey",
    category: "Honey & Dairy",
    title: "Sundarbans wild honey, seasonal harvest",
    description:
      "Raw, unprocessed honey collected by registered mouals from the Sundarbans. Naturally thick, floral, and fully traceable to the collector group.",
    image:
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=1400&auto=format&fit=crop",
    district: "Satkhira",
    harvestDate: "2026-05-15",
    harvestDateLabel: "15 May 2026",
    totalKg: 500,
    availableKg: 180,
    pricePerKg: 850,
    minOrderKg: 1,
    deliveryCharge: 130,
    status: "open",
    operatorName: "Harun Gazi",
    farmName: "Sundarbans Moual Network",
    highlights: ["Raw & unprocessed", "Collector traceable", "Limited batch"],
  },
  {
    id: "b5",
    slug: "natore-summer-vegetable-mix-2026",
    cropName: "Summer Vegetables",
    category: "Vegetable",
    title: "Natore summer vegetable mix",
    description:
      "A curated mix of fresh summer vegetables grown with minimal pesticide use. Includes seasonal picks like pointed gourd, okra, and eggplant, harvested the same day of dispatch.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1400&auto=format&fit=crop",
    district: "Natore",
    harvestDate: "2026-05-20",
    harvestDateLabel: "20 May 2026",
    totalKg: 1200,
    availableKg: 760,
    pricePerKg: 60,
    minOrderKg: 5,
    deliveryCharge: 90,
    status: "open",
    operatorName: "Shahinur Rahman",
    farmName: "Natore Agro Group",
    highlights: ["Same-day harvest", "Low pesticide", "Mixed seasonal box"],
  },
  {
    id: "b6",
    slug: "jamalpur-nakfazli-mango-2026",
    cropName: "Nak Fazli Mango",
    category: "Fruit",
    title: "Jamalpur Nak Fazli, late-season favorite",
    description:
      "Large, fragrant Nak Fazli mangoes from Jamalpur. A late-season favorite with rich sweetness, ideal for eating fresh or making aamras.",
    image:
      "https://images.unsplash.com/photo-1605027990121-cbae9e0642df?q=80&w=1400&auto=format&fit=crop",
    district: "Jamalpur",
    harvestDate: "2026-06-30",
    harvestDateLabel: "30 Jun 2026",
    totalKg: 1500,
    availableKg: 1500,
    pricePerKg: 110,
    minOrderKg: 5,
    deliveryCharge: 120,
    status: "open",
    operatorName: "Biplob Hossain",
    farmName: "Jamalpur Orchard Circle",
    highlights: ["Late-season variety", "Large & fragrant", "Fresh from orchard"],
  },
  {
    id: "b7",
    slug: "pabna-onion-2026",
    cropName: "Deshi Onion",
    category: "Spice",
    title: "Pabna deshi onion, storage-grade",
    description:
      "Strong-flavored deshi onions grown in Pabna's river-char soil. Properly cured for longer shelf life and delivered directly from farmers.",
    image:
      "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?q=80&w=1400&auto=format&fit=crop",
    district: "Pabna",
    harvestDate: "2026-05-12",
    harvestDateLabel: "12 May 2026",
    totalKg: 5000,
    availableKg: 0,
    pricePerKg: 55,
    minOrderKg: 10,
    deliveryCharge: 100,
    status: "open",
    operatorName: "Saidul Haque",
    farmName: "Pabna Char Farmers",
    highlights: ["Cured for storage", "Strong flavor", "Direct from char"],
  },
  {
    id: "b8",
    slug: "mymensingh-river-fish-2026",
    cropName: "River Fish (Rui)",
    category: "Fish",
    title: "Mymensingh river Rui, harvest booking",
    description:
      "Naturally raised river-style Rui from Mymensingh ponds. Book in kilos and receive freshly harvested, cleaned-on-request fish after the harvest day.",
    image:
      "https://images.unsplash.com/photo-1534043464124-3be32fe000c9?q=80&w=1400&auto=format&fit=crop",
    district: "Mymensingh",
    harvestDate: "2026-05-22",
    harvestDateLabel: "22 May 2026",
    totalKg: 900,
    availableKg: 410,
    pricePerKg: 380,
    minOrderKg: 2,
    deliveryCharge: 160,
    status: "open",
    operatorName: "Jalal Uddin",
    farmName: "Mymensingh Fish Co-op",
    highlights: ["Fresh harvest booking", "Cleaned on request", "Pond raised"],
  },
]

export function getBatchById(id: string) {
  return BATCHES.find((b) => b.id === id || b.slug === id)
}

export function formatKg(kg: number) {
  return `${kg.toLocaleString("en-BD")} kg`
}

export function formatBdt(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`
}

export function soldPercent(batch: HarvestBatch) {
  if (batch.totalKg <= 0) return 0
  return Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100)
}
