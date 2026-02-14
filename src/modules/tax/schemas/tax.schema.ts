import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type TaxDocument = Tax & Document;

@Schema({
  timestamps: true,
  collection: "taxes",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Tax {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, required: true, trim: true })
  code: string;

  @Prop({ type: Number, required: true })
  rate: number;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({ type: [Types.ObjectId], ref: "Product", required: false })
  applicableProducts?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: "Category", required: false })
  applicableCategories?: Types.ObjectId[];

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const TaxSchema = SchemaFactory.createForClass(Tax);

TaxSchema.index({ code: 1 });
TaxSchema.index({ isActive: 1 });
