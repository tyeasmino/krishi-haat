export type Role = "user" | "operator" | "admin"

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
}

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

export type PaymentStatus = "VALID" | "FAILED" | "CANCELLED"

export interface PaymentRecord {
  _id: string
  orderId: string
  batchId: string
  tranId: string
  valId?: string | null
  bankTranId?: string | null
  amount: number
  storeAmount?: number | null
  currency: "BDT"
  status: PaymentStatus
  cardType: string
  buyerEmail: string
  operatorEmail: string
  cropName: string
  createdAt: string
  validatedAt?: string | null
}

export interface PaymentSummary {
  totalRevenue: number
  validCount: number
  failedCount: number
}

export interface CountBreakdown {
  status?: string
  category?: string
  role?: string
  count: number
}

export interface BreakdownSlice {
  label: string
  count: number
  color: string
}

export interface MonthlyPoint {
  month: string
  revenue: number
  orders: number
}

export interface TopBatch {
  id: string
  title: string
  image: string
  revenue: number
  kgSold: number
  orders: number
}

export interface PaymentInitResult {
  mode: "demo" | "sslcommerz"
  orderId: string
  tranId: string
  amount: number
  gatewayUrl: string
}

/** Safe, public summary shown on the gateway result pages. */
export interface PaymentReceipt {
  _id: string
  batchTitle: string
  cropName: string
  farmName: string
  quantityKg: number
  totalAmount: number
  status: OrderStatus
  paymentStatus: OrderPaymentStatus
  tranId: string
}

export interface BuyerStats {
  totalOrders: number
  activeOrders: number
  totalKgPurchased: number
  totalSpent: number
  statusBreakdown: CountBreakdown[]
  monthlySpend: MonthlyPoint[]
}

export interface OperatorStats {
  totalBatches: number
  openBatches: number
  totalKgSold: number
  totalRevenue: number
  batchesByStatus: CountBreakdown[]
  monthlyRevenue: MonthlyPoint[]
  topBatches: TopBatch[]
}

export interface AdminOrderStats {
  totalUsers: number
  totalOperators: number
  pendingVerification: number
  totalBatches: number
  totalOrders: number
  totalRevenue: number
  ordersByStatus: CountBreakdown[]
  monthlyRevenue: MonthlyPoint[]
  batchesByCategory: CountBreakdown[]
  usersByRole: CountBreakdown[]
}

export interface BatchOrderSummary {
  totalOrders: number
  totalKgSold: number
  kgLeft: number
  revenue: number
}
