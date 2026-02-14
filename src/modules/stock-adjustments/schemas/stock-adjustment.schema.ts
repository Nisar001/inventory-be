import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type StockAdjustmentDocument = StockAdjustment & Document;

@Schema({
  timestamps: true,
  collection: "stock_adjustments",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class StockAdjustment {
  @Prop({ type: String, required: true, unique: true, trim: true })
  adjustmentNumber: string;

  @Prop({ type: Types.ObjectId, ref: "Warehouse", required: true })
  warehouse: Types.ObjectId;

  @Prop({
    type: String,
    enum: ["damaged", "lost", "found", "correction", "other"],
    required: true,
  })
  reason: string;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: "Product" },
        currentQuantity: Number,
        adjustmentQuantity: Number,
        newQuantity: Number,
        reason: String,
      },
    ],
    default: [],
  })
  items: Array<{
    product: Types.ObjectId;
    currentQuantity: number;
    adjustmentQuantity: number;
    newQuantity: number;
    reason: string;
  }>;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  createdBy?: Types.ObjectId;

  @Prop({ type: Date, required: false })
  adjustmentDate?: Date;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const StockAdjustmentSchema = SchemaFactory.createForClass(StockAdjustment);

StockAdjustmentSchema.index({ adjustmentNumber: 1 });
StockAdjustmentSchema.index({ warehouse: 1 });
StockAdjustmentSchema.index({ reason: 1 });
StockAdjustmentSchema.index({ createdAt: -1 });
