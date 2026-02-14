import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { PURCHASE_ORDER_STATUS, PAYMENT_STATUS } from "../../../common/constants/app.constants";

export type PurchaseOrderDocument = PurchaseOrder & Document;

@Schema({
  timestamps: true,
  collection: "purchase_orders",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class PurchaseOrder {
  @Prop({ type: String, required: true, unique: true, trim: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: "Supplier", required: true })
  supplier: Types.ObjectId;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: "Product" },
        quantity: Number,
        unitPrice: Number,
        tax: Number,
        totalPrice: Number,
      },
    ],
    default: [],
  })
  items: Array<{
    product: Types.ObjectId;
    quantity: number;
    unitPrice: number;
    tax: number;
    totalPrice: number;
  }>;

  @Prop({ type: Number, default: 0 })
  subtotal: number;

  @Prop({ type: Number, default: 0 })
  taxAmount: number;

  @Prop({ type: Number, default: 0 })
  shippingCost: number;

  @Prop({ type: Number, default: 0 })
  totalAmount: number;

  @Prop({
    type: String,
    enum: Object.values(PURCHASE_ORDER_STATUS),
    default: PURCHASE_ORDER_STATUS.DRAFT,
  })
  status: string;

  @Prop({
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PENDING,
  })
  paymentStatus: string;

  @Prop({ type: Date, required: false })
  expectedDeliveryDate?: Date;

  @Prop({ type: Date, required: false })
  actualDeliveryDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  createdBy?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const PurchaseOrderSchema = SchemaFactory.createForClass(PurchaseOrder);

PurchaseOrderSchema.index({ orderNumber: 1 });
PurchaseOrderSchema.index({ supplier: 1 });
PurchaseOrderSchema.index({ status: 1 });
PurchaseOrderSchema.index({ createdAt: -1 });
