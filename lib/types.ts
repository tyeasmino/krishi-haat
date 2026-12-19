export type Role = "user" | "operator" | "admin"

export interface Crop {
  _id: string
  name: string
  category: "Fruit" | "Vegetable" | "Rice & Grain" | "Fish" | "Honey & Dairy" | "Spice"
  image: string
  season: string
  description: string
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface AppUser {
  _id: string
  name: string
  email: string
  image?: string | null
  role: Role
  phone?: string
  district?: string
  address?: string
  farmName?: string
  isVerified?: boolean
  createdAt?: string
}
