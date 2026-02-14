import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { ORDER_STATUS, PAYMENT_STATUS } from "../../../common/constants/app.constants";

export type SalesOrderDocument = SalesOrder & Document;

@Schema({
  timestamps: true,
  collection: "sales_orders",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class SalesOrder {
  @Prop({ type: String, required: true, unique: true, trim: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: "Customer", required: true })
  customer: Types.ObjectId;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: "Product" },
        quantity: Number,
        unitPrice: Number,
        discount: Number,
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
    discount: number;
    tax: number;
    totalPrice: number;
  }>;

  @Prop({ type: Number, default: 0 })
  subtotal: number;

  @Prop({ type: Number, default: 0 })
  totalDiscount: number;

  @Prop({ type: Number, default: 0 })
  taxAmount: number;

  @Prop({ type: Number, default: 0 })
  totalAmount: number;

  @Prop({
    type: String,
    enum: Object.values(ORDER_STATUS),
    default: ORDER_STATUS.PENDING,
  })
  status: string;

  @Prop({
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PENDING,
  })
  paymentStatus: string;

  @Prop({
    type: String,
    enum: ["retail", "wholesale", "credit"],
    default: "retail",
  })
  saleType: string;

  @Prop({ type: Date, required: false })
  dueDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  createdBy?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const SalesOrderSchema = SchemaFactory.createForClass(SalesOrder);

SalesOrderSchema.index({ orderNumber: 1 });
SalesOrderSchema.index({ customer: 1 });
SalesOrderSchema.index({ status: 1 });
SalesOrderSchema.index({ createdAt: -1 });
