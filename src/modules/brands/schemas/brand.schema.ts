import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type BrandDocument = Brand & Document;

@Schema({
  timestamps: true,
  collection: "brands",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Brand {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({ type: String, required: false, trim: true })
  website?: string;

  @Prop({ type: String, required: false })
  logo?: string;

  @Prop({ type: String, required: false, trim: true })
  email?: string;

  @Prop({ type: String, required: false, trim: true })
  phone?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);

BrandSchema.index({ name: 1 });
BrandSchema.index({ isActive: 1 });
