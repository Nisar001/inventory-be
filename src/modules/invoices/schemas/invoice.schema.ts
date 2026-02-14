import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { INVOICE_STATUS, PAYMENT_STATUS } from "../../../common/constants/app.constants";

export type InvoiceDocument = Invoice & Document;

@Schema({
  timestamps: true,
  collection: "invoices",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Invoice {
  @Prop({ type: String, required: true, unique: true, trim: true })
  invoiceNumber: string;

  @Prop({ type: Types.ObjectId, ref: "SalesOrder", required: false })
  salesOrder?: Types.ObjectId;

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

  @Prop({ type: Number, default: 0 })
  paidAmount: number;

  @Prop({ type: Number, default: 0 })
  remainingBalance: number;

  @Prop({
    type: String,
    enum: Object.values(INVOICE_STATUS),
    default: INVOICE_STATUS.DRAFT,
  })
  status: string;

  @Prop({
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PENDING,
  })
  paymentStatus: string;

  @Prop({ type: Date, required: false })
  invoiceDate?: Date;

  @Prop({ type: Date, required: false })
  dueDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: String, required: false, trim: true })
  terms?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  createdBy?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);

InvoiceSchema.index({ invoiceNumber: 1 });
InvoiceSchema.index({ customer: 1 });
InvoiceSchema.index({ status: 1 });
InvoiceSchema.index({ paymentStatus: 1 });
InvoiceSchema.index({ dueDate: 1 });
InvoiceSchema.index({ createdAt: -1 });
