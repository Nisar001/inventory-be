import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ProductDocument = Product & Document;

@Schema({
  timestamps: true,
  collection: "products",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Product {
  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({ type: String, required: true, unique: true, trim: true })
  sku: string;

  @Prop({ type: String, required: false, trim: true })
  barcode?: string;

  @Prop({ type: Types.ObjectId, ref: "Category", required: true })
  category: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Brand", required: false })
  brand?: Types.ObjectId;

  @Prop({
    type: {
      costPrice: { type: Number, default: 0 },
      sellingPrice: { type: Number, default: 0 },
      wholesalePrice: { type: Number, default: 0 },
      minRetailPrice: { type: Number, default: 0 },
      maxRetailPrice: { type: Number, default: 0 },
    },
    default: {},
  })
  pricing: Record<string, number>;

  @Prop({
    type: String,
    enum: ["piece", "dozen", "packet", "box", "carton", "kg", "liter"],
    default: "piece",
  })
  unit: string;

  @Prop({
    type: [
      {
        size: String,
        color: String,
        variant: String,
      },
    ],
    default: [],
  })
  variants: Array<{ size: string; color: string; variant: string }>;

  @Prop({ type: Date, required: false })
  expiryDate?: Date;

  @Prop({ type: Number, default: 0 })
  reorderLevel: number;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: String, required: false })
  image?: string;

  @Prop({
    type: String,
    required: true,
    enum: ["cloth", "accessory", "other"],
    default: "cloth",
  })
  productType: string;

  @Prop({ type: String, required: false, trim: true })
  material?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ sku: 1 });
ProductSchema.index({ barcode: 1 });
ProductSchema.index({ category: 1 });
ProductSchema.index({ brand: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ createdAt: -1 });
