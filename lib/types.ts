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

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled"

export interface Batch {
  _id: string
  cropId: string
  cropName: string
  category: string
  title: string
  description: string
  image: string
  district: string
  harvestDate: string
  totalKg: number
  availableKg: number
  pricePerKg: number
  minOrderKg: number
  deliveryCharge: number
  status: BatchStatus
  operatorId?: string
  operatorName: string
  operatorEmail: string
  farmName: string
  createdAt?: string
  updatedAt?: string
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled"

export type OrderPaymentStatus = "unpaid" | "paid" | "refund_pending"

export interface Order {
  _id: string
  batchId: string
  batchTitle: string
  cropName: string
  image: string
  harvestDate: string
  operatorEmail: string
  farmName: string
  buyerName: string
  buyerEmail: string
  buyerPhone: string
  deliveryAddress: string
  deliveryDistrict: string
  quantityKg: number
  pricePerKg: number
  deliveryCharge: number
  totalAmount: number
  status: OrderStatus
  paymentStatus: OrderPaymentStatus
  tranId: string
  valId?: string | null
  createdAt: string
  updatedAt?: string
}

export interface BuyerStats {
  totalOrders: number
  activeOrders: number
  totalKgPurchased: number
  totalSpent: number
}

export interface OperatorStats {
  totalBatches: number
  openBatches: number
  totalKgSold: number
  totalRevenue: number
}

export interface AdminOrderStats {
  totalUsers: number
  totalOperators: number
  pendingVerification: number
  totalBatches: number
  totalOrders: number
  totalRevenue: number
}

export interface BatchOrderSummary {
  totalOrders: number
  totalKgSold: number
  kgLeft: number
  revenue: number
}
