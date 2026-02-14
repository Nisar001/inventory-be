import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type DiscountDocument = Discount & Document;

@Schema({
  timestamps: true,
  collection: "discounts",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Discount {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, required: false, trim: true })
  code?: string;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({ type: String, enum: ["percentage", "fixed"], required: true })
  type: string;

  @Prop({ type: Number, required: true })
  value: number;

  @Prop({ type: [Types.ObjectId], ref: "Product", required: false })
  applicableProducts?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: "Category", required: false })
  applicableCategories?: Types.ObjectId[];

  @Prop({ type: Number, required: false })
  minOrderAmount?: number;

  @Prop({ type: Number, required: false })
  maxDiscountAmount?: number;

  @Prop({ type: Date, required: false })
  validFrom?: Date;

  @Prop({ type: Date, required: false })
  validUntil?: Date;

  @Prop({ type: Number, default: 0 })
  usageLimit: number;

  @Prop({ type: Number, default: 0 })
  usageCount: number;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const DiscountSchema = SchemaFactory.createForClass(Discount);

DiscountSchema.index({ code: 1 });
DiscountSchema.index({ isActive: 1 });
DiscountSchema.index({ applicableProducts: 1 });
DiscountSchema.index({ applicableCategories: 1 });
