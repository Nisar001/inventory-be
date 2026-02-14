import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ReturnDocument = Return & Document;

@Schema({
  timestamps: true,
  collection: "returns",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Return {
  @Prop({ type: String, required: true, unique: true, trim: true })
  returnNumber: string;

  @Prop({
    type: String,
    enum: ["sales_return", "purchase_return"],
    required: true,
  })
  returnType: string;

  @Prop({ type: Types.ObjectId, ref: "SalesOrder", required: false })
  salesOrder?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "PurchaseOrder", required: false })
  purchaseOrder?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Customer", required: false })
  customer?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Supplier", required: false })
  supplier?: Types.ObjectId;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: "Product" },
        quantity: Number,
        unitPrice: Number,
        reason: String,
        totalPrice: Number,
      },
    ],
    default: [],
  })
  items: Array<{
    product: Types.ObjectId;
    quantity: number;
    unitPrice: number;
    reason: string;
    totalPrice: number;
  }>;

  @Prop({ type: Number, default: 0 })
  totalReturnAmount: number;

  @Prop({
    type: String,
    enum: ["pending", "approved", "rejected", "completed"],
    default: "pending",
  })
  status: string;

  @Prop({ type: String, required: false, trim: true })
  reason?: string;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  createdBy?: Types.ObjectId;

  @Prop({ type: Date, required: false })
  approvedDate?: Date;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const ReturnSchema = SchemaFactory.createForClass(Return);

ReturnSchema.index({ returnNumber: 1 });
ReturnSchema.index({ returnType: 1 });
ReturnSchema.index({ status: 1 });
ReturnSchema.index({ createdAt: -1 });
