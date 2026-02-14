import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type PricingDocument = Pricing & Document;

@Schema({
  timestamps: true,
  collection: "pricing",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Pricing {
  @Prop({ type: Types.ObjectId, ref: "Product", required: true, unique: true })
  product: Types.ObjectId;

  @Prop({ type: Number, required: true })
  costPrice: number;

  @Prop({ type: Number, required: true })
  sellingPrice: number;

  @Prop({ type: Number, required: false })
  wholesalePrice?: number;

  @Prop({ type: Number, required: false })
  minRetailPrice?: number;

  @Prop({ type: Number, required: false })
  maxRetailPrice?: number;

  @Prop({ type: Number, required: false })
  basePrice?: number;

  @Prop({ type: String, required: false })
  pricingType?: string;

  @Prop({ type: Array, required: false })
  tieredPricing?: Array<{ quantity: number; price: number }>;

  @Prop({ type: Number, required: false })
  maxPrice?: number;

  @Prop({ type: Number, required: false })
  minPrice?: number;

  @Prop({ type: Number, required: false })
  marginPercentage?: number;

  @Prop({ type: Date, required: false })
  effectiveFrom?: Date;

  @Prop({ type: Date, required: false })
  effectiveUntil?: Date;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const PricingSchema = SchemaFactory.createForClass(Pricing);

PricingSchema.index({ product: 1 });
PricingSchema.index({ isActive: 1 });
