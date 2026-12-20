import type { HarvestBatch, CropCategory } from "@/lib/krishi"
import type { Batch } from "@/lib/types"

export function harvestDateLabel(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

/** Convert API batch shape to the UI shape used by existing cards/details. */
export function toHarvestBatch(batch: Batch): HarvestBatch {
  return {
    id: batch._id,
    slug: batch._id,
    cropName: batch.cropName,
    category: batch.category as CropCategory,
    title: batch.title,
    description: batch.description,
    image: batch.image,
    district: batch.district,
    harvestDate: new Date(batch.harvestDate).toISOString().slice(0, 10),
    harvestDateLabel: harvestDateLabel(batch.harvestDate),
    totalKg: batch.totalKg,
    availableKg: batch.availableKg,
    pricePerKg: batch.pricePerKg,
    minOrderKg: batch.minOrderKg,
    deliveryCharge: batch.deliveryCharge,
    status: batch.status,
    operatorName: batch.operatorName,
    farmName: batch.farmName,
    highlights: ["Direct from verified farm", "Traceable source", "Fresh after harvest"],
  }
}

export function toHarvestBatches(batches: Batch[]) {
  return batches.map(toHarvestBatch)
}
